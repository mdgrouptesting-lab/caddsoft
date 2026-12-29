'use client';

import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { GraduationCap } from 'lucide-react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button, Field } from '@/components/ui';
import { CourseSelect } from '@/components/ui/CourseSelect';

/** Shown in place of the dashboard until the student has a course. */
export function ChooseCourse() {
  const { user } = useAuth();
  const toast = useToast();
  const [course, setCourse] = useState({ id: '', title: '' });
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !course.id) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), { courseId: course.id, courseName: course.title });
      toast('Your course is saved.', 'success');
    } catch {
      toast('Could not save your course. Please try again.', 'error');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="surface mx-auto max-w-xl p-7 sm:p-9">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
        <GraduationCap size={22} />
      </span>
      <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
        Which course are you studying?
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-slate-500">
        We need this once. Your certificate is made for the course you choose here.
      </p>
      <Field label="Course" required className="mt-6">
        <CourseSelect value={course.id} onChange={setCourse} required />
      </Field>
      <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
        Save my course
      </Button>
    </form>
  );
}
