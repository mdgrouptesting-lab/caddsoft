import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, Hand, MonitorPlay, Users, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveJoinForm } from './LiveJoinForm';

/**
 * Link that opens the join form with a course or program already chosen.
 * From another page use '/': lists that load late on the other pages would push the form away.
 */
export function liveHref(page: '/' | '/programs', name?: string) {
  return `${page}${name ? `?live=${encodeURIComponent(name)}` : ''}#join-live`;
}

/** Small red "Live" marker with a pulsing dot. */
export function LiveTag({ children = 'Live', className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-2.5 py-1 text-[11.5px] font-bold text-white',
        className,
      )}
    >
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/80 motion-reduce:animate-none" />
        <span className="relative h-2 w-2 rounded-full bg-white" />
      </span>
      {children}
    </span>
  );
}

const POINTS = [
  {
    icon: Users,
    title: 'Learn with a teacher',
    body: 'Our faculty teach the class live and show each step on the software.',
  },
  {
    icon: Hand,
    title: 'Ask your doubts',
    body: 'Stop and ask during the class, and get the answer right there.',
  },
  {
    icon: MonitorPlay,
    title: 'Practise as you learn',
    body: 'Work on real drawings and projects along with your class.',
  },
];

/** Main live classes promotion, with the join form. Used on home, courses and programs. */
export function LiveClasses({
  title,
  body,
  programs,
}: {
  title: string;
  body: string;
  programs: string[];
}) {
  return (
    <section id="join-live" className="scroll-mt-20 py-14 sm:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-10 text-white shadow-soft sm:px-12 sm:py-14">
          <span aria-hidden className="absolute inset-0 -z-10 bg-grid-dark [background-size:40px_40px]" />
          <span
            aria-hidden
            className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-brand-600/35 blur-[110px]"
          />
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <div>
              <Link
                href="/courses"
                aria-label="See all live courses"
                className="group relative grid h-28 w-28 place-items-center"
              >
                <span
                  aria-hidden
                  className="absolute inset-3 animate-ping rounded-full bg-brand-500/30 [animation-duration:2.2s] motion-reduce:animate-none"
                />
                <span aria-hidden className="absolute inset-1 rounded-full bg-brand-500/30" />
                <span className="relative grid h-20 w-20 place-items-center rounded-full bg-brand-500 transition duration-300 group-hover:scale-110">
                  <Video size={36} />
                </span>
              </Link>
              <h2 className="mt-7 text-balance font-display text-[30px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[44px]">
                {title}
              </h2>
              <p className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-slate-300">{body}</p>
              <ul className="mt-8 space-y-5">
                {POINTS.map((p) => (
                  <li key={p.title} className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                      <p.icon size={20} />
                    </span>
                    <div>
                      <h3 className="font-display text-[16.5px] font-bold">{p.title}</h3>
                      <p className="mt-0.5 text-[14.5px] leading-relaxed text-slate-300">{p.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <Suspense fallback={<div className="min-h-[480px] rounded-3xl bg-white" />}>
              <LiveJoinForm programs={programs} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Slim strip shown above a list, so live classes are seen before scrolling. */
export function LiveStrip({ title, body }: { title: string; body: string }) {
  return (
    <a
      href="#join-live"
      className="group mb-8 flex flex-col gap-5 sm:gap-9 rounded-2xl bg-brand-600 p-6 text-white transition hover:bg-brand-700 sm:flex-row sm:items-center sm:px-8"
    >
      <span aria-hidden className="relative grid h-14 w-14 shrink-0 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/25 [animation-duration:2.2s] motion-reduce:animate-none" />
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-white text-brand-600">
          <Video size={26} />
        </span>
      </span>
      <span className="flex-1">
        <span className="block font-display text-[21px] font-bold leading-snug sm:text-[24px]">
          {title}
        </span>
        <span className="mt-1 block text-[15px] leading-relaxed text-white/90">{body}</span>
      </span>
      <span className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-bold text-brand-700">
        Join live class <ArrowRight size={16} className="transition group-hover:translate-x-1" />
      </span>
    </a>
  );
}
