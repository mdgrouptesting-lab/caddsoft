'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, PlayCircle, Search, Video } from 'lucide-react';
import type { Course } from '@/lib/types';
import { watchCourses } from '@/lib/queries';
import { EmptyState, Input, LinkButton } from '@/components/ui';
import { LiveTag, liveHref } from './LiveClasses';

export interface ProgramSummary {
  slug: string;
  name: string;
  body: string;
}

/** Every program with its linked courses, searchable by program, course or software. */
export function ProgramDirectory({ programs }: { programs: ProgramSummary[] }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [q, setQ] = useState('');

  useEffect(() => watchCourses(setCourses, { publishedOnly: true }), []);

  const needle = q.trim().toLowerCase();
  const rows = programs
    .map((p) => ({ ...p, courses: courses.filter((c) => c.category === p.name) }))
    .filter(
      (p) =>
        !needle ||
        [p.name, ...p.courses.flatMap((c) => [c.title, c.software ?? ''])].some((s) =>
          s.toLowerCase().includes(needle),
        ),
    );

  return (
    <>
      <div className="relative mb-8">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search programs, courses or software…"
          aria-label="Search programs"
          className="pl-10"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="No programs match your search"
          description="Try a different program, course or software name."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {rows.map((p) => (
            <article key={p.slug} className="surface flex flex-col p-7">
              <LiveTag className="mb-3 w-fit">Live classes</LiveTag>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                <Link href={`/programs/${p.slug}`} className="hover:text-brand-700">
                  {p.name}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
                {p.body}
              </p>
              {p.courses.length > 0 && (
                <ul className="mt-5 space-y-2">
                  {p.courses.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-[14px] font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-brand-950/30"
                      >
                        <PlayCircle size={18} className="shrink-0 text-brand-600" />
                        <span className="flex-1">{c.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
                <LinkButton href={liveHref('/programs', p.name)}>
                  <Video size={16} /> Join live class
                </LinkButton>
                <Link
                  href={`/programs/${p.slug}`}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-600 hover:gap-2.5"
                >
                  Explore program <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
