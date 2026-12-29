'use client';

import { useEffect, useState, type SelectHTMLAttributes } from 'react';
import { watchCourses } from '@/lib/queries';
import type { Course } from '@/lib/types';
import { Select } from '@/components/ui';

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> & {
  value: string;
  /** Shown when the saved course is no longer in the public list. */
  currentTitle?: string;
  onChange: (course: Pick<Course, 'id' | 'title'>) => void;
};

/** Published courses, grouped by program. */
export function CourseSelect({ value, currentTitle, onChange, ...props }: Props) {
  const [courses, setCourses] = useState<Course[] | null>(null);
  useEffect(() => watchCourses(setCourses, { publishedOnly: true }), []);

  const programs = Array.from(new Set((courses ?? []).map((c) => c.category))).sort();
  const missing = value && !courses?.some((c) => c.id === value);

  return (
    <Select
      {...props}
      value={value}
      onChange={(e) => {
        const course = courses?.find((c) => c.id === e.target.value);
        if (course) onChange({ id: course.id, title: course.title });
      }}
    >
      <option value="" disabled>
        {courses ? 'Choose a course' : 'Loading courses…'}
      </option>
      {missing && <option value={value}>{currentTitle || value}</option>}
      {programs.map((p) => (
        <optgroup key={p} label={p}>
          {courses!
            .filter((c) => c.category === p)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
        </optgroup>
      ))}
    </Select>
  );
}
