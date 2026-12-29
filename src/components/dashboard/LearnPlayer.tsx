'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Download, Lock, Video } from 'lucide-react';
import type { Course } from '@/lib/types';
import { fetchCourseById } from '@/lib/queries';
import { useCourseVideos } from '@/lib/use-course-videos';
import { LessonList, LessonPlayer } from '@/components/site/LessonVideos';
import { Badge, Button, EmptyState, LinkButton, PageLoader } from '@/components/ui';

export function LearnPlayer({ courseId }: { courseId: string }) {
  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const videos = useCourseVideos(courseId);
  const { lessons, states, active, activeIndex, canWatch, select, video } = videos;

  useEffect(() => {
    fetchCourseById(courseId).then(setCourse, () => setCourse(null));
  }, [courseId]);

  const percent = lessons.length ? Math.round((videos.watchedCount / lessons.length) * 100) : 0;

  if (course === undefined || videos.loading) {
    return <PageLoader label="Loading your course…" />;
  }

  if (course === null) {
    return (
      <EmptyState
        title="Course not found"
        description="This course may have been removed."
        action={
          <LinkButton href="/dashboard/my-courses" className="mt-2">
            My courses
          </LinkButton>
        }
      />
    );
  }

  if (!videos.enrolled) {
    return (
      <EmptyState
        icon={<Lock size={22} />}
        title="You are not enrolled in this course"
        description="Buy the course and, once our team verifies your payment, your videos open here, one new video each day."
        action={
          <LinkButton href={`/courses/${course.slug}`} className="mt-2">
            View course details
          </LinkButton>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/my-courses"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition hover:text-brand-600"
      >
        <ArrowLeft size={14} /> Back to my courses
      </Link>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* ------------------------------------------------------- Player */}
        <div className="min-w-0">
          {lessons.length > 0 ? (
            <LessonPlayer videos={videos} poster={course.thumbnailUrl || undefined} />
          ) : (
            <EmptyState
              icon={<Video size={22} />}
              title="No videos uploaded yet"
              description="Your instructor is adding videos to this course. They will appear here automatically."
            />
          )}

          {active && (
            <div className="surface mt-5 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-400">
                    Video {activeIndex + 1} of {lessons.length}
                  </p>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {active.title}
                  </h2>
                </div>
                {states[activeIndex] === 'watched' && (
                  <Badge tone="green">
                    <CheckCircle2 size={12} /> Watched
                  </Badge>
                )}
              </div>

              {active.description && (
                <p className="mt-4 text-[14.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {active.description}
                </p>
              )}

              {video?.resourceUrl && (
                <a
                  href={video.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-[13.5px] font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300"
                >
                  <Download size={15} /> Lesson resources
                </a>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!canWatch(activeIndex - 1)}
                  onClick={() => select(lessons[activeIndex - 1].id)}
                >
                  <ChevronLeft size={15} /> Previous
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!canWatch(activeIndex + 1)}
                  onClick={() => select(lessons[activeIndex + 1].id)}
                >
                  Next <ChevronRight size={15} />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* ---------------------------------------------------- Curriculum */}
        <aside className="surface h-fit overflow-hidden xl:sticky xl:top-24">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <Badge>{course.category}</Badge>
            <h3 className="mt-2.5 font-display text-[15.5px] font-bold leading-snug text-slate-900 dark:text-white">
              {course.title}
            </h3>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="text-slate-500">
                  {videos.watchedCount} / {lessons.length} watched
                </span>
                <span className="text-brand-600 dark:text-brand-400">{percent}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="max-h-[560px] overflow-y-auto">
            <LessonList videos={videos} />
          </div>
        </aside>
      </div>
    </div>
  );
}
