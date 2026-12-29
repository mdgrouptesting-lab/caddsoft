'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Cog,
  Gauge,
  Layers3,
  MonitorPlay,
  Ruler,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  BuildingGraphic,
  CertificateGraphic,
  ClassroomGraphic,
  FloatChip,
  GearGraphic,
  LiveClassGraphic,
} from './HeroGraphics';

interface Slide {
  kicker: string;
  title: [string, string, string?];
  body: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  tags: string[];
  art: React.ReactNode;
}

const SLIDES: Slide[] = [
  {
    kicker: 'Live classes',
    title: ['Join live classes for ', 'every course', ' and program'],
    body: 'Learn AutoCAD, Revit, SolidWorks and more live with our faculty. Ask your doubts in class and practise as you learn.',
    primary: { label: 'Join Live Classes', href: '#join-live' },
    secondary: { label: 'See All Courses', href: '/courses' },
    tags: ['Live with faculty', 'Every course', 'Every program'],
    art: (
      <>
        <LiveClassGraphic />
        <FloatChip className="-bottom-1 left-3 sm:bottom-3 sm:left-4">
          <Users size={14} className="text-accent-600" /> Learn with your class
        </FloatChip>
        <FloatChip className="right-3 top-2 sm:right-4 sm:top-4">
          <Video size={14} className="text-brand-600" /> Taught live
        </FloatChip>
      </>
    ),
  },
  {
    kicker: 'Civil · Architecture CADD',
    title: ['Design buildings the way ', 'the industry', ' does'],
    body: 'Master AutoCAD, Revit, StaadPro and ETABS with hands-on projects — from the first floor plan to full structural analysis.',
    primary: { label: 'Browse Courses', href: '/courses' },
    secondary: { label: 'Explore Civil CADD', href: '/programs/civil-cadd' },
    tags: ['AutoCAD', 'Revit', 'StaadPro', 'ETABS'],
    art: (
      <>
        <BuildingGraphic />
        <FloatChip className="left-4 top-6 sm:left-8">
          <Ruler size={14} className="text-accent-600" /> AutoCAD 2D &amp; 3D
        </FloatChip>
        <FloatChip className="right-4 top-1/3 sm:right-6">
          <Layers3 size={14} className="text-brand-600" /> Revit BIM
        </FloatChip>
        <FloatChip className="bottom-6 left-1/4">
          <Gauge size={14} className="text-emerald-600" /> Structural analysis
        </FloatChip>
      </>
    ),
  },
  {
    kicker: 'Mechanical CADD',
    title: ['Engineer parts that are ', 'ready for production', ''],
    body: 'Model, assemble and simulate in SolidWorks, CATIA and ANSYS — the industry-standard tools for product design.',
    primary: { label: 'Browse Courses', href: '/courses' },
    secondary: { label: 'Explore Mechanical CADD', href: '/programs/mechanical-cadd' },
    tags: ['SolidWorks', 'CATIA', 'ANSYS', 'Creo'],
    art: (
      <>
        <GearGraphic />
        <FloatChip className="bottom-8 right-4 sm:right-8">
          <Cog size={14} className="text-accent-600" /> Assemblies &amp; drawings
        </FloatChip>
        <FloatChip className="left-4 top-6 sm:left-8">
          <Gauge size={14} className="text-brand-600" /> FEA simulation
        </FloatChip>
      </>
    ),
  },
  {
    kicker: 'Learn online',
    title: ['Video lessons you can ', 'learn anywhere', ''],
    body: 'Enroll online, unlock recorded lessons as soon as your payment is verified, and track your progress lesson by lesson.',
    primary: { label: 'Browse Courses', href: '/courses' },
    secondary: { label: 'Create Free Account', href: '/register' },
    tags: ['Video lessons', 'Free previews', 'Progress tracking'],
    art: (
      <>
        <ClassroomGraphic />
        <FloatChip className="-bottom-1 right-3 sm:bottom-3 sm:right-4">
          <MonitorPlay size={14} className="text-accent-600" /> Learn at your pace
        </FloatChip>
      </>
    ),
  },
  {
    kicker: 'Certification',
    title: ['Earn a certificate ', 'employers can verify', ''],
    body: 'Successful participants receive a CADD Software International Certificate with a special hologram — verifiable online by registration number.',
    primary: { label: 'Start Learning', href: '/courses' },
    secondary: { label: 'Verify a Certificate', href: '/verification' },
    tags: ['Hologram seal', 'Online verification', 'MSME registered'],
    art: (
      <>
        <CertificateGraphic />
        <FloatChip className="right-4 top-8 sm:right-8">
          <BadgeCheck size={14} className="text-emerald-600" /> Verified online
        </FloatChip>
        <FloatChip className="bottom-8 left-4 sm:left-8">
          <ShieldCheck size={14} className="text-accent-600" /> Hologram-protected
        </FloatChip>
      </>
    ),
  },
];

/** How long each slide stays on screen, in milliseconds. */
const INTERVAL = 3000;

/** Light full-width hero carousel: copy on the left, a blueprint illustration on the right. */
export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = SLIDES.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Always auto-advance. Any manual change (arrow, dot, swipe, key) resets the
  // timer because the effect re-runs whenever the index changes.
  useEffect(() => {
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative isolate overflow-hidden bg-gradient-to-b from-slate-100 via-white to-white text-slate-900"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* blueprint backdrop */}
      <div className="absolute inset-0 -z-10 bg-grid-light [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
      <div className="absolute -left-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-brand-200/45 blur-[120px]" />
      <div className="absolute -bottom-48 right-0 -z-10 h-[460px] w-[460px] rounded-full bg-slate-200/80 blur-[120px]" />

      <div className="mx-auto w-full max-w-[1280px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:pb-28 lg:pt-20">
        {/* every slide sits in the same grid cell, so the section keeps the tallest slide's height */}
        <div className="grid [grid-template-areas:'stack']">
          {SLIDES.map((s, i) => {
            const on = i === index;
            // One h1 for the page; the other slides use h2.
            const Heading = i === 0 ? 'h1' : 'h2';
            return (
              <div
                key={s.kicker}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={!on}
                inert={!on}
                className={cn(
                  'grid items-center gap-10 transition-all duration-700 ease-out [grid-area:stack] lg:grid-cols-[1.05fr_1fr] lg:gap-14',
                  on ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
                )}
              >
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
                    {s.kicker}
                  </span>
                  <Heading className="mt-6 text-balance font-display text-[38px] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[52px] lg:text-[60px]">
                    {s.title[0]}
                    <span className="bg-gradient-to-r from-brand-700 to-brand-500 bg-clip-text text-transparent">
                      {s.title[1]}
                    </span>
                    {s.title[2]}
                  </Heading>
                  <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600 sm:text-[17px]">
                    {s.body}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href={s.primary.href}
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 text-[15px] font-semibold text-white shadow-lift transition hover:bg-brand-700"
                    >
                      {s.primary.label} <ArrowRight size={16} />
                    </Link>
                    <Link
                      href={s.secondary.href}
                      className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-[15px] font-semibold text-slate-800 transition hover:border-brand-500 hover:text-brand-700"
                    >
                      {s.secondary.label}
                    </Link>
                  </div>
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-slate-600"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mx-auto aspect-[6/5] w-full max-w-[560px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_40px_90px_-40px_rgba(30,30,30,.4)]">
                  <div className="absolute inset-0 bg-grid-light [background-size:24px_24px]" />
                  {s.art}
                </div>
              </div>
            );
          })}
        </div>

        {/* controls */}
        <div className="mt-10 flex items-center gap-4 sm:gap-5 lg:mt-12">
          <div className="flex gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.kicker}
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${s.kicker}`}
                aria-current={i === index}
                className="group relative h-1.5 w-6 overflow-hidden rounded-full bg-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 sm:w-14"
              >
                <span
                  key={i === index ? `on-${index}` : 'off'}
                  className={cn(
                    'absolute inset-y-0 left-0 rounded-full bg-brand-600',
                    i === index ? 'w-full' : 'w-0 group-hover:w-1/3',
                    i === index && 'animate-[grow_3s_linear_both]',
                  )}
                  // keep the progress bar in step with INTERVAL
                  style={i === index ? { animationDuration: `${INTERVAL}ms` } : undefined}
                />
              </button>
            ))}
          </div>
          <span className="whitespace-nowrap font-mono text-[12px] text-slate-500">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 outline-none transition hover:border-brand-600 hover:bg-brand-600 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 outline-none transition hover:border-brand-600 hover:bg-brand-600 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
