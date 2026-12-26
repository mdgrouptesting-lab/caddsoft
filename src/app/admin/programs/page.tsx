'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { deleteDoc, doc } from 'firebase/firestore';
import { Eye, Layers, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { watchCourses, watchPrograms } from '@/lib/queries';
import type { Course, Program } from '@/lib/types';
import { useToast } from '@/components/providers/ToastProvider';
import { Button, EmptyState, Input, LinkButton, Skeleton } from '@/components/ui';

export default function AdminProgramsPage() {
  const toast = useToast();
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [q, setQ] = useState('');
  const [busySlug, setBusySlug] = useState<string | null>(null);

  useEffect(() => watchPrograms(setPrograms), []);
  useEffect(() => watchCourses(setCourses), []);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (programs ?? []).filter((p) => !needle || p.name.toLowerCase().includes(needle));
  }, [programs, q]);

  const linkedCourses = (p: Program) => (courses ?? []).filter((c) => c.category === p.name).length;

  async function remove(program: Program) {
    const linked = linkedCourses(program);
    if (linked > 0) {
      toast(
        `Move or delete the ${linked} course${linked === 1 ? '' : 's'} in ${program.name} first.`,
        'error',
      );
      return;
    }
    if (!window.confirm(`Delete "${program.name}"?\n\nThis removes its public page. This cannot be undone.`)) {
      return;
    }
    setBusySlug(program.slug);
    try {
      await deleteDoc(doc(db, 'programs', program.slug));
      toast('Program deleted.', 'success');
    } catch {
      toast('Could not delete the program.', 'error');
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search programs…"
            aria-label="Search programs"
            className="pl-10"
          />
        </div>
        <LinkButton href="/admin/programs/new">
          <Plus size={16} /> New program
        </LinkButton>
      </div>

      {programs === null ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Layers size={22} />}
          title={programs.length === 0 ? 'No programs yet' : 'No programs match your search'}
          description={
            programs.length === 0
              ? 'Create a program, then add courses to it.'
              : 'Try a different name or clear the search box.'
          }
        />
      ) : (
        <div className="surface divide-y divide-slate-200 overflow-hidden dark:divide-slate-800">
          {visible.map((p) => {
            const linked = linkedCourses(p);
            return (
              <div key={p.slug} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/programs/${p.slug}`}
                    className="font-display text-[15.5px] font-bold text-slate-900 hover:text-brand-600 dark:text-white"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 text-[12.5px] text-slate-500">
                    {courses === null
                      ? 'Counting courses…'
                      : `${linked} course${linked === 1 ? '' : 's'}`}
                    , {p.software.length} software topic{p.software.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <LinkButton href={`/programs/${p.slug}`} size="sm" variant="outline" target="_blank">
                    <Eye size={15} /> View
                  </LinkButton>
                  <LinkButton href={`/admin/programs/${p.slug}`} size="sm">
                    <Pencil size={15} /> Edit
                  </LinkButton>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    loading={busySlug === p.slug}
                    disabled={courses === null}
                    onClick={() => remove(p)}
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
