'use client';

import { useEffect, useState } from 'react';
import type { Course } from '@/lib/types';
import { watchCourses } from '@/lib/queries';
import { Skeleton } from '@/components/ui';
import { CourseCard } from './CourseCard';

/** Published courses that belong to one program. A course's category is its program name. */
export function ProgramCourses({ programName }: { programName: string }) {
  const [courses, setCourses] = useState<Course[] | null>(null);

  useEffect(() => watchCourses(setCourses, { publishedOnly: true }), []);

  if (courses === null) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  const mine = courses.filter((c) => c.category === programName);

  if (mine.length === 0) {
    return (
      <p className="text-[15px] text-slate-600 dark:text-slate-400">
        Online courses for this program are being added. Please check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {mine.map((c) => (
        <CourseCard key={c.id} course={c} />
      ))}
    </div>
  );
}
