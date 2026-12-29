'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  GraduationCap,
  PlayCircle,
  ShieldCheck,
  Star,
  Users,
  Video,
} from 'lucide-react';
import type { Course } from '@/lib/types';
import { fetchCourseBySlug } from '@/lib/queries';
import { useCourseVideos } from '@/lib/use-course-videos';
import { useAuth } from '@/components/providers/AuthProvider';
import { LessonList, LessonPlayer } from './LessonVideos';
import { liveHref } from './LiveClasses';
import { PageHero } from '@/components/site/PageHero';
import {
  Badge,
  EmptyState,
  LinkButton,
  PageLoader,
  Section,
} from '@/components/ui';
import { formatINR, secondsToClock } from '@/lib/utils';

export function CourseDetail({ slug }: { slug: string }) {
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const videos = useCourseVideos(course?.id);
  const { lessons, enrolled, active } = videos;

  useEffect(() => {
    let cancelled = false;
    fetchCourseBySlug(slug)
      .catch(() => null)
      .then((c) => {
        if (!cancelled) setCourse(c);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (course === undefined) return <PageLoader label="Loading course…" />;

  if (course === null) {
    return (
      <Section>
        <div className="container max-w-xl">
          <EmptyState
            icon={<BookOpen size={22} />}
            title="Course not found"
            description="This course may have been unpublished or the link is incorrect."
            action={
              <LinkButton href="/courses" className="mt-2">
                Browse all courses
              </LinkButton>
            }
          />
        </div>
      </Section>
    );
  }

  const discount =
    course.mrp && course.mrp > course.price
      ? Math.round(((course.mrp - course.price) / course.mrp) * 100)
      : 0;

  const totalSeconds = lessons.reduce((sum, l) => sum + (l.durationSeconds || 0), 0);

  return (
    <>
      <PageHero
        title={course.title}
        subtitle={course.shortDescription}
        crumbs={[{ label: 'Courses', href: '/courses' }, { label: course.title }]}
      />

      <Section className="pt-12">
        <div className="container grid items-start gap-10 lg:grid-cols-[1fr_380px]">
          {/* -------------------------------------------------------- Main */}
          <div className="min-w-0">
            {(videos.loading || lessons.length > 0) && (
              <div id="lesson-video" className="mb-8 scroll-mt-28">
                <LessonPlayer videos={videos} poster={course.thumbnailUrl || undefined} />
                {active && (
                  <p className="mt-3 text-[14px] font-medium text-slate-700 dark:text-slate-300">
                    {active.title}
                    {!enrolled && active.isFreePreview && ' (free, no sign-in needed)'}
                  </p>
                )}
              </div>
            )}

            {/* The videos come first: they are what a student opens a course for. */}
            <div className="mb-10">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Course videos
              </h2>
              {lessons.length > 0 ? (
                <>
                  <p className="mt-1 text-[14px] text-slate-600 dark:text-slate-400">
                    One new video opens each day, after you finish the one before it. Videos you have
                    watched stay open.
                  </p>
                  <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50">
                    <LessonList
                      videos={videos}
                      onSelect={() =>
                        document.getElementById('lesson-video')?.scrollIntoView({ behavior: 'smooth' })
                      }
                    />
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  {videos.loading ? 'Loading videos…' : 'Videos for this course are being uploaded.'}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge>{course.category}</Badge>
              <Badge tone="slate">{course.level}</Badge>
              {course.software && <Badge tone="amber">{course.software}</Badge>}
              {course.certificate && (
                <Badge tone="green">
                  <Award size={11} /> Certificate
                </Badge>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-600 dark:text-slate-400">
              {course.durationWeeks ? (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} className="text-brand-600" /> {course.durationWeeks} weeks
                </span>
              ) : null}
              <span className="flex items-center gap-1.5">
                <PlayCircle size={14} className="text-brand-600" /> {lessons.length} lesson
                {lessons.length === 1 ? '' : 's'}
              </span>
              {totalSeconds > 0 && (
                <span className="flex items-center gap-1.5">
                  <BookOpen size={14} className="text-brand-600" /> {secondsToClock(totalSeconds)}{' '}
                  total
                </span>
              )}
              {course.language && (
                <span className="flex items-center gap-1.5">
                  <Globe size={14} className="text-brand-600" /> {course.language}
                </span>
              )}
              {course.studentsCount ? (
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-brand-600" /> {course.studentsCount} enrolled
                </span>
              ) : null}
              {course.rating ? (
                <span className="flex items-center gap-1.5 text-amber-600">
                  <Star size={14} className="fill-current" /> {course.rating.toFixed(1)}
                </span>
              ) : null}
            </div>

            <div className="prose-site mt-9">
              <h3 className="!mt-0">About this course</h3>
              {course.description.split('\n').filter(Boolean).map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>

            {course.outcomes?.length > 0 && (
              <div className="surface mt-9 p-7">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  What you will learn
                </h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {course.outcomes.map((o) => (
                    <li
                      key={o}
                      className="flex items-start gap-2.5 text-[14px] text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {course.syllabus?.length > 0 && (
              <div className="mt-9">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Syllabus
                </h3>
                <ol className="mt-5 space-y-2">
                  {course.syllabus.map((s, i) => (
                    <li
                      key={s}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-[14px] text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-400">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* ------------------------------------------------------ Sidebar */}
          <aside className="lg:sticky lg:top-28">
            <div className="surface overflow-hidden">
              <div className="relative aspect-[16/9] bg-gradient-to-br from-brand-700 to-ink-900">
                {course.thumbnailUrl ? (
                  <Image
                    src={course.thumbnailUrl}
                    alt={course.title}
                    fill
                    sizes="380px"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center">
                    <GraduationCap size={44} className="text-white/30" />
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-end gap-3">
                  <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {course.price > 0 ? formatINR(course.price) : 'Free'}
                  </span>
                  {discount > 0 && (
                    <>
                      <span className="pb-1 text-[15px] text-slate-400 line-through">
                        {formatINR(course.mrp!)}
                      </span>
                      <span className="mb-1 rounded-full bg-accent-700 px-2 py-0.5 text-[11px] font-bold text-white">
                        {discount}% OFF
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-6 space-y-2.5">
                  {enrolled ? (
                    <LinkButton href={`/dashboard/learn/${course.id}`} size="lg" className="w-full">
                      <PlayCircle size={17} /> Go to course
                    </LinkButton>
                  ) : user ? (
                    <LinkButton href={`/checkout/${course.id}`} size="lg" className="w-full">
                      Enroll Now
                    </LinkButton>
                  ) : (
                    <>
                      <LinkButton
                        href={`/login?next=${encodeURIComponent(`/checkout/${course.id}`)}`}
                        size="lg"
                        className="w-full"
                      >
                        Log in to Enroll
                      </LinkButton>
                      <LinkButton href="/register" variant="outline" size="lg" className="w-full">
                        Create an account
                      </LinkButton>
                    </>
                  )}
                </div>

                {enrolled && (
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-emerald-600">
                    <CheckCircle2 size={14} /> You are enrolled in this course
                  </p>
                )}

                <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-[13.5px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  {[
                    { icon: PlayCircle, label: 'Full lifetime access to recorded lessons' },
                    { icon: Award, label: 'CADD Software International Certificate' },
                    { icon: ShieldCheck, label: 'Manual UPI verification — no card needed' },
                    { icon: Users, label: 'Placement assistance & advisor support' },
                  ].map((f) => (
                    <li key={f.label} className="flex items-start gap-2.5">
                      <f.icon size={15} className="mt-0.5 shrink-0 text-brand-600" />
                      {f.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-ink-900 p-6 text-white">
              <p className="font-display text-[18px] font-bold">Prefer a live class?</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-300">
                This course is also taught live by our faculty.
              </p>
              <LinkButton href={liveHref('/', course.title)} className="mt-4 w-full">
                <Video size={16} /> Join live class
              </LinkButton>
            </div>

            <div className="surface mt-4 p-5">
              <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                Questions about this course?{' '}
                <Link href="/contact" className="font-semibold text-brand-600 hover:underline">
                  Talk to an advisor
                </Link>{' '}
                or call <span className="font-semibold">+91-9612909791</span>.
              </p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
