'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ArrowLeft, Eye, Layers, Plus, Save, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import type { Program } from '@/lib/types';
import { useToast } from '@/components/providers/ToastProvider';
import {
  Button,
  EmptyState,
  Field,
  Input,
  LinkButton,
  PageLoader,
  Textarea,
} from '@/components/ui';
import { slugify } from '@/lib/utils';

interface SoftwareRow {
  key: number;
  name: string;
  body: string;
  topics: string;
}

const EMPTY = {
  name: '',
  breadcrumb: '',
  heading: '',
  intro: '',
  noteTitle: '',
  noteBody: '',
  order: '',
};

const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
const lines = (text: string) => text.split('\n').map((s) => s.trim()).filter(Boolean);

let nextKey = 0;
const newRow = (): SoftwareRow => ({ key: nextKey++, name: '', body: '', topics: '' });

/** Creates a program when programSlug is null, otherwise edits that program. */
export function ProgramEditor({ programSlug }: { programSlug: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [software, setSoftware] = useState<SoftwareRow[]>([]);
  const [savedName, setSavedName] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>(
    programSlug ? 'loading' : 'ready',
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!programSlug) return;
    let cancelled = false;
    getDoc(doc(db, 'programs', programSlug))
      .then((snap) => {
        if (cancelled) return;
        if (!snap.exists()) {
          setStatus('missing');
          return;
        }
        const p = snap.data() as Program;
        setForm({
          name: p.name,
          breadcrumb: p.breadcrumb,
          heading: p.heading,
          intro: p.intro.join('\n\n'),
          noteTitle: p.softwareNote.title,
          noteBody: p.softwareNote.body.join('\n\n'),
          order: String(p.order),
        });
        setSoftware(
          p.software.map((s) => ({
            key: nextKey++,
            name: s.name,
            body: s.body,
            topics: (s.topics ?? []).join('\n'),
          })),
        );
        setSavedName(p.name);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('missing');
      });
    return () => {
      cancelled = true;
    };
  }, [programSlug]);

  function set(key: keyof typeof EMPTY, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setRow(key: number, change: Partial<SoftwareRow>) {
    setSoftware((rows) => rows.map((r) => (r.key === key ? { ...r, ...change } : r)));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const slug = programSlug ?? slugify(name);
    if (!name || !slug) {
      toast('Enter a program name using letters or numbers.', 'error');
      return;
    }

    setBusy(true);
    try {
      const all = (await getDocs(collection(db, 'programs'))).docs.map((d) => d.data() as Program);
      const clash = all.some(
        (p) =>
          (p.slug !== programSlug && p.name.toLowerCase() === name.toLowerCase()) ||
          (!programSlug && p.slug === slug),
      );
      if (clash) {
        toast('Another program already uses this name.', 'error');
        return;
      }

      const program: Omit<Program, 'demo'> = {
        slug,
        name,
        breadcrumb: form.breadcrumb.trim() || name,
        heading: form.heading.trim() || `${name} Program`,
        intro: paragraphs(form.intro),
        softwareNote: {
          title: form.noteTitle.trim() || `${name} Software`,
          body: paragraphs(form.noteBody),
        },
        software: software
          .filter((s) => s.name.trim())
          .map((s) => ({ name: s.name.trim(), body: s.body.trim(), topics: lines(s.topics) })),
        order: Number(form.order) || Math.max(0, ...all.map((p) => p.order)) + 1,
      };

      const batch = writeBatch(db);
      const ref = doc(db, 'programs', slug);
      if (programSlug) {
        batch.update(ref, { ...program, updatedAt: serverTimestamp() });
      } else {
        batch.set(ref, { ...program, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }

      // Courses point at their program by name, so a rename has to carry them along.
      if (programSlug && savedName !== name) {
        const linked = await getDocs(
          query(collection(db, 'courses'), where('category', '==', savedName)),
        );
        linked.docs.forEach((d) => batch.update(d.ref, { category: name }));
      }

      await batch.commit();
      setSavedName(name);
      toast('Program saved. The website updates within about a minute.', 'success');
      if (!programSlug) router.replace(`/admin/programs/${slug}`);
    } catch {
      toast('Could not save the program. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  if (status === 'loading') return <PageLoader label="Loading program…" />;

  if (status === 'missing') {
    return (
      <EmptyState
        icon={<Layers size={22} />}
        title="Program not found"
        description="It may have been deleted, or the page could not reach the database."
        action={
          <LinkButton href="/admin/programs" className="mt-2">
            All programs
          </LinkButton>
        }
      />
    );
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/programs"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition hover:text-brand-600"
        >
          <ArrowLeft size={14} /> All programs
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {programSlug && (
            <Link
              href={`/programs/${programSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-600 hover:underline"
            >
              <Eye size={14} /> View public page
            </Link>
          )}
          <Button type="submit" loading={busy}>
            {!busy && <Save size={16} />}
            {programSlug ? 'Save changes' : 'Create program'}
          </Button>
        </div>
      </div>

      <section className="surface p-6">
        <h2 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
          Program basics
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            label="Program Name"
            required
            hint={
              programSlug
                ? 'Courses in this program are updated if you rename it.'
                : `Public URL: /programs/${slugify(form.name) || 'your-program'}`
            }
          >
            <Input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Civil CADD"
              required
            />
          </Field>
          <Field label="Display Order" hint="Lower numbers appear first. Leave empty to add it last.">
            <Input
              type="number"
              min={1}
              value={form.order}
              onChange={(e) => set('order', e.target.value)}
            />
          </Field>
          <Field label="Page Heading" hint="Large title at the top of the program page.">
            <Input
              value={form.heading}
              onChange={(e) => set('heading', e.target.value)}
              placeholder="e.g. Civil Engineering Program"
            />
          </Field>
          <Field label="Breadcrumb Label" hint="Short name in the page trail.">
            <Input
              value={form.breadcrumb}
              onChange={(e) => set('breadcrumb', e.target.value)}
              placeholder="e.g. Civil Engineering"
            />
          </Field>
          <Field
            label="Introduction"
            required
            hint="Leave a blank line between paragraphs. The first one also appears on program cards."
            className="sm:col-span-2"
          >
            <Textarea
              value={form.intro}
              onChange={(e) => set('intro', e.target.value)}
              className="min-h-48"
              required
            />
          </Field>
        </div>
      </section>

      <section className="surface p-6">
        <h2 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
          Software section
        </h2>
        <div className="mt-5 grid gap-4">
          <Field label="Section Title">
            <Input
              value={form.noteTitle}
              onChange={(e) => set('noteTitle', e.target.value)}
              placeholder="e.g. Civil Engineering Software"
            />
          </Field>
          <Field label="Section Text" hint="Leave a blank line between paragraphs.">
            <Textarea
              value={form.noteBody}
              onChange={(e) => set('noteBody', e.target.value)}
              className="min-h-28"
            />
          </Field>
        </div>
      </section>

      <section className="surface p-6">
        <h2 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
          Software covered
        </h2>
        <div className="mt-5 space-y-5">
          {software.map((s, i) => (
            <div
              key={s.key}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                  {s.name || `Software ${i + 1}`}
                </h3>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  onClick={() => setSoftware((rows) => rows.filter((r) => r.key !== s.key))}
                >
                  <Trash2 size={15} /> Remove
                </Button>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field label="Name" required className="sm:col-span-2">
                  <Input
                    value={s.name}
                    onChange={(e) => setRow(s.key, { name: e.target.value })}
                    placeholder="e.g. AutoCAD"
                    required
                  />
                </Field>
                <Field label="Description">
                  <Textarea
                    value={s.body}
                    onChange={(e) => setRow(s.key, { body: e.target.value })}
                    className="min-h-40"
                  />
                </Field>
                <Field label="Topics" hint="One topic per line.">
                  <Textarea
                    value={s.topics}
                    onChange={(e) => setRow(s.key, { topics: e.target.value })}
                    className="min-h-40"
                  />
                </Field>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => setSoftware((rows) => [...rows, newRow()])}
          >
            <Plus size={16} /> Add software
          </Button>
        </div>
      </section>
    </form>
  );
}
