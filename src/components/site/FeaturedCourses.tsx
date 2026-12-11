'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { Course } from '@/lib/types';
import { fetchPublishedCourses } from '@/lib/queries';
import { isFirebaseConfigured } from '@/lib/firebase';
import { Skeleton } from '@/components/ui';
import { CourseCard } from './CourseCard';

/** The newest published courses from Firestore, with a graceful empty state. */
export function FeaturedCourses({ limit = 6 }: { limit?: number }) {
  const [courses, setCourses] = useState<Course[] | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setCourses([]);
      return;
    }
    fetchPublishedCourses()
      .then((list) => setCourses(list.slice(0, limit)))
      .catch(() => setCourses([]));
  }, [limit]);

  if (courses === null) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="surface overflow-hidden">
            <Skeleton className="aspect-[16/9] rounded-none" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
          <BookOpen size={22} />
        </span>
        <p className="max-w-md text-[15px] text-slate-600">
          New online courses are being added. Meanwhile, explore our classroom programs.
        </p>
        <Link
          href="/programs/civil-cadd"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-600 hover:gap-2.5"
        >
          View programs <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((c) => (
        <CourseCard key={c.id} course={c} />
      ))}
    </div>
  );
}
