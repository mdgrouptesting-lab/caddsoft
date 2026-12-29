'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Phone, Video } from 'lucide-react';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { fetchPublishedCourses } from '@/lib/queries';
import { site } from '@/content/site';
import { Button, Field, Input, Select } from '@/components/ui';

const EMPTY = { name: '', phone: '', courseCategory: '' };

/**
 * Short request form for live classes. Requests land in Admin > Enquiries.
 * A link with `?live=<course or program name>` opens it with that name chosen.
 */
export function LiveJoinForm({ programs }: { programs: string[] }) {
  const chosen = useSearchParams().get('live') ?? '';
  const [courses, setCourses] = useState<string[]>([]);
  const [form, setForm] = useState({ ...EMPTY, courseCategory: chosen });
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    fetchPublishedCourses()
      .then((list) => setCourses(list.map((c) => c.title)))
      .catch((err) => console.warn('Could not load courses:', err));
  }, []);

  useEffect(() => {
    if (!chosen) return;
    setForm((f) => ({ ...f, courseCategory: chosen }));
    setState('idle');
  }, [chosen]);

  const set =
    (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: '',
        courseCategory: form.courseCategory,
        message: 'Wants to join the live classes.',
        source: 'live-class',
        handled: false,
        createdAt: serverTimestamp(),
      });
      setForm(EMPTY);
      setState('done');
    } catch (err) {
      console.error(err);
      setState('failed');
    }
  }

  if (state === 'done') {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-center text-slate-900">
        <CheckCircle2 size={44} className="mx-auto text-accent-600" />
        <h3 className="mt-4 font-display text-[22px] font-bold">Request received</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
          We will call you with the batch timing and fees for your live class.
        </p>
        <Button type="button" variant="outline" className="mt-6" onClick={() => setState('idle')}>
          Join another class
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl bg-white p-6 text-left text-slate-900 sm:p-8">
      <h3 className="font-display text-[22px] font-bold">Join a live class</h3>
      <p className="mt-1.5 text-[14px] text-slate-600">
        Tell us what you want to learn. We will call you with the batch timing.
      </p>
      <div className="mt-5 space-y-4">
        <Field label="Name" required>
          <Input
            value={form.name}
            onChange={set('name')}
            autoComplete="name"
            placeholder="Your full name"
            required
          />
        </Field>
        <Field label="Phone number" required>
          <Input
            value={form.phone}
            onChange={set('phone')}
            type="tel"
            autoComplete="tel"
            pattern="[+0-9 \-]{10,16}"
            title="Enter a phone number with at least 10 digits"
            placeholder="10-digit mobile number"
            required
          />
        </Field>
        <Field label="Course or program" required>
          <Select value={form.courseCategory} onChange={set('courseCategory')} required>
            <option value="">Choose a course or program</option>
            <optgroup label="Programs">
              {programs.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </optgroup>
            {courses.length > 0 && (
              <optgroup label="Courses">
                {courses.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </optgroup>
            )}
          </Select>
        </Field>
      </div>
      <Button type="submit" size="lg" loading={state === 'busy'} className="mt-6 w-full">
        {state !== 'busy' && <Video size={18} />}
        Join live class
      </Button>
      {state === 'failed' && (
        <p role="alert" className="mt-3 text-[13.5px] font-medium text-rose-700">
          Your request could not be sent. Please try again or call {site.phones[0]}.
        </p>
      )}
      <a
        href={`tel:${site.phones[0].replace(/[^+\d]/g, '')}`}
        className="mt-4 flex items-center justify-center gap-2 text-[13.5px] font-semibold text-slate-700 hover:text-brand-700"
      >
        <Phone size={14} /> Or call {site.phones[0]}
      </a>
    </form>
  );
}
