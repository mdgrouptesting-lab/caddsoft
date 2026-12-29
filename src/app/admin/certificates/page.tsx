'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { doc, serverTimestamp, writeBatch, updateDoc } from 'firebase/firestore';
import { Award, Ban, ExternalLink, Pencil, RotateCcw, Save, Search, X } from 'lucide-react';
import { db } from '@/lib/firebase';
import {
  certificateKey,
  watchCertificates,
  watchCertificateTemplates,
  watchCourses,
  watchStudents,
} from '@/lib/queries';
import type { CertificateTemplate, Course, StudentCertificate, UserProfile } from '@/lib/types';
import { useToast } from '@/components/providers/ToastProvider';
import { CertificateView } from '@/components/site/CertificateView';
import { Badge, Button, EmptyState, Field, Input, Select, Skeleton } from '@/components/ui';

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const dayOf = (ms: number) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(ms));

const empty = () => ({
  studentUid: '',
  studentName: '',
  courseId: '',
  courseName: '',
  software: '',
  template: '',
  registrationNo: '',
  during: '',
  centre: '',
  grade: '',
  issued: today(),
  photo: '',
});

/** Shrinks a photo in the browser, so it is small enough to sit in the certificate record. */
async function photoToDataUrl(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const [w, h] = [532, 660];
    const scale = Math.max(w / image.width, h / image.height);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(
      image,
      (w - image.width * scale) / 2,
      (h - image.height * scale) / 2,
      image.width * scale,
      image.height * scale,
    );
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function AdminCertificatesPage() {
  const toast = useToast();
  const [certificates, setCertificates] = useState<StudentCertificate[] | null>(null);
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [people, setPeople] = useState<UserProfile[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const linkUsed = useRef(false);

  useEffect(() => watchCertificates(setCertificates), []);
  useEffect(() => watchCertificateTemplates(setTemplates), []);
  useEffect(() => watchCourses(setCourses), []);
  useEffect(() => watchStudents(setPeople), []);

  const students = people.filter((p) => p.role === 'student');
  const template = templates.find((t) => t.id === form.template);

  const courseFields = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    return {
      courseId,
      courseName: course?.title || '',
      software: course?.software || '',
      template: course?.certificateTemplate || '',
      centre: '',
    };
  };

  function pickStudent(uid: string) {
    const person = students.find((p) => p.uid === uid);
    setForm((f) => ({
      ...f,
      studentUid: uid,
      studentName: person?.name || f.studentName,
      registrationNo: person?.registrationNo || f.registrationNo,
      ...(person?.courseId ? courseFields(person.courseId) : {}),
    }));
  }

  // "Issue certificate" on the Students page links here with the student chosen.
  useEffect(() => {
    if (linkUsed.current || !courses.length || !people.length) return;
    linkUsed.current = true;
    const uid = new URLSearchParams(window.location.search).get('student');
    if (uid) pickStudent(uid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, people]);

  const record = useMemo<StudentCertificate>(() => {
    const id = certificateKey(form.registrationNo);
    return {
      id,
      registrationNo: id,
      studentName: form.studentName.trim(),
      courseName: form.courseName.trim(),
      programName: courses.find((c) => c.id === form.courseId)?.category || '',
      courseId: form.courseId,
      template: form.template,
      software: form.software.trim(),
      centre: form.centre.trim(),
      during: form.during.trim(),
      grade: form.grade.trim(),
      photo: form.photo,
      issuedOn: Date.parse(`${form.issued || today()}T12:00:00+05:30`),
      valid: true,
    };
  }, [form, courses]);

  const set = (key: keyof ReturnType<typeof empty>) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function reset() {
    setEditing(null);
    setForm(empty());
  }

  function edit(c: StudentCertificate) {
    setEditing(c.id);
    setForm({
      studentUid: people.find((p) => p.registrationNo === c.id)?.uid || '',
      studentName: c.studentName,
      courseId: c.courseId || '',
      courseName: c.courseName,
      software: c.software || '',
      template: c.template || '',
      registrationNo: c.id,
      during: c.during || '',
      centre: c.centre || '',
      grade: c.grade || '',
      issued: dayOf(c.issuedOn),
      photo: c.photo || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!certificates) return;
    const existing = certificates.find((c) => c.id === record.id);
    if (existing && editing !== record.id) {
      toast(`${record.id} is already used by ${existing.studentName}.`, 'error');
      return;
    }
    const student = students.find((p) => p.uid === form.studentUid);
    if (student?.registrationNo && student.registrationNo !== record.id) {
      toast(`${student.name} already has the number ${student.registrationNo}.`, 'error');
      return;
    }

    setBusy(true);
    try {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'certificates', record.id),
        { ...record, valid: existing?.valid ?? true, updatedAt: serverTimestamp() },
        { merge: true },
      );
      if (student) {
        batch.update(doc(db, 'users', student.uid), {
          registrationNo: record.id,
          courseId: record.courseId,
          courseName: record.courseName,
        });
      }
      await batch.commit();
      toast(`Certificate ${record.id} saved. The student can download it now.`, 'success');
      reset();
    } catch {
      toast('Could not save the certificate. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function toggleValid(c: StudentCertificate) {
    if (c.valid && !window.confirm(`Withdraw certificate ${c.id} of ${c.studentName}?\n\nThe verification page will say it is not valid. You can restore it later.`)) {
      return;
    }
    setBusyId(c.id);
    try {
      await updateDoc(doc(db, 'certificates', c.id), { valid: !c.valid });
      toast(c.valid ? 'Certificate withdrawn.' : 'Certificate restored.', 'success');
    } catch {
      toast('Could not update the certificate.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  const needle = q.trim().toLowerCase();
  const visible = (certificates ?? []).filter((c) =>
    [c.id, c.studentName, c.courseName].some((f) => f?.toLowerCase().includes(needle)),
  );

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="surface p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[17px] font-bold text-slate-900 dark:text-white">
              {editing ? `Edit certificate ${editing}` : 'Issue a certificate'}
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              The design follows the course. The student gets it by entering the registration number on
              the verification page.
            </p>
          </div>
          {editing && (
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              <X size={15} /> Cancel
            </Button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Field label="Student account" hint="Leave empty for a student without an account.">
            <Select value={form.studentUid} onChange={(e) => pickStudent(e.target.value)}>
              <option value="">No account</option>
              {students.map((p) => (
                <option key={p.uid} value={p.uid}>
                  {p.name || p.email} ({p.email})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Name on certificate" required>
            <Input value={form.studentName} onChange={set('studentName')} required />
          </Field>
          <Field label="Registration No (Student ID)" required>
            <Input
              value={form.registrationNo}
              onChange={set('registrationNo')}
              placeholder="e.g. A20260000001"
              className="uppercase"
              disabled={!!editing}
              required
            />
          </Field>
          <Field label="Course" required>
            <Select
              value={form.courseId}
              onChange={(e) => setForm((f) => ({ ...f, ...courseFields(e.target.value) }))}
              required
            >
              <option value="" disabled>
                Choose a course
              </option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Course name as printed" required>
            <Input value={form.courseName} onChange={set('courseName')} required />
          </Field>
          <Field label="Certificate design" required hint="Chosen by the course. Change it only if needed.">
            <Select value={form.template} onChange={set('template')} required>
              <option value="" disabled>
                Choose a design
              </option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="During" required hint="Short, as on your certificates.">
            <Input value={form.during} onChange={set('during')} placeholder="e.g. 15th Jun 2026" required />
          </Field>
          <Field label="Date of issue" required>
            <Input type="date" value={form.issued} onChange={set('issued')} required />
          </Field>
          <Field label="Software (side panel)">
            <Input value={form.software} onChange={set('software')} placeholder="e.g. AutoCAD 2D + 3D" />
          </Field>
          <Field label="At (centre)" hint="Empty uses the centre of the design.">
            <Input value={form.centre} onChange={set('centre')} placeholder={template?.centre} />
          </Field>
          <Field label="Grade" hint="Kept in the record. The design has no place for it.">
            <Input value={form.grade} onChange={set('grade')} placeholder="e.g. A+" />
          </Field>
          <Field label="Student photo" hint={form.photo ? 'Photo added.' : 'Printed in the top right corner.'}>
            <Input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const input = e.target;
                const file = input.files?.[0];
                if (!file) return;
                try {
                  const photo = await photoToDataUrl(file);
                  setForm((f) => ({ ...f, photo }));
                } catch {
                  toast('This photo could not be read. Please use a JPG or PNG.', 'error');
                }
                input.value = '';
              }}
            />
          </Field>
        </div>

        <Button type="submit" loading={busy} disabled={!certificates} className="mt-6">
          {!busy && <Save size={16} />} {editing ? 'Save changes' : 'Issue certificate'}
        </Button>

        {form.template && (
          <div className="mt-6 max-w-3xl border-t border-slate-200 pt-6 dark:border-slate-800">
            <p className="mb-3 text-[13px] font-semibold text-slate-700 dark:text-slate-300">Preview</p>
            <CertificateView certificate={record} />
          </div>
        )}
      </form>

      <section className="surface p-4">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search issued certificates by number, name or course…"
            className="pl-10"
          />
        </div>
      </section>

      {certificates === null ? (
        <Skeleton className="h-40" />
      ) : visible.length === 0 ? (
        <EmptyState icon={<Award size={22} />} title="No certificates found" />
      ) : (
        <div className="surface divide-y divide-slate-200 overflow-hidden dark:divide-slate-800">
          {visible.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900 dark:text-white">{c.studentName}</p>
                  <Badge tone="slate">{c.id}</Badge>
                  {c.demo && <Badge tone="amber">Sample</Badge>}
                  {!c.valid && <Badge tone="red">Withdrawn</Badge>}
                </div>
                <p className="mt-0.5 truncate text-[12.5px] text-slate-500">
                  {c.courseName} · {templates.find((t) => t.id === c.template)?.name || 'No design'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={`/verification?reg=${encodeURIComponent(c.id)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                >
                  <ExternalLink size={15} /> View
                </a>
                <Button variant="outline" size="sm" onClick={() => edit(c)}>
                  <Pencil size={15} /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={busyId === c.id}
                  className={c.valid ? 'text-rose-600' : 'text-emerald-600'}
                  onClick={() => toggleValid(c)}
                >
                  {c.valid ? <Ban size={15} /> : <RotateCcw size={15} />} {c.valid ? 'Withdraw' : 'Restore'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <section>
        <h2 className="font-display text-[17px] font-bold text-slate-900 dark:text-white">
          Certificate designs
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Which design a course uses is set on the course itself, under Courses.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {templates.map((t) => (
            <figure key={t.id} className="surface overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.preview} alt={`${t.name} design`} className="w-full" />
              <figcaption className="p-3 text-[12.5px]">
                <span className="block font-semibold text-slate-900 dark:text-white">{t.name}</span>
                <span className="text-slate-500">
                  {courses.filter((c) => c.certificateTemplate === t.id).map((c) => c.title).join(', ') ||
                    'No course uses this yet'}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
