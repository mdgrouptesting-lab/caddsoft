'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Building2,
  Code,
  Compass,
  Cpu,
  Frame,
  Layers,
  MapPinned,
  Wind,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveTag } from './LiveClasses';

export interface CarouselItem {
  slug: string;
  name: string;
  body: string;
}

const ICONS: Record<string, typeof Building2> = {
  'civil-cadd': Building2,
  'mechanical-cadd': Cpu,
  'project-management': Layers,
  'electrical-cadd': Zap,
  'architecture-cadd': Compass,
  'structural-engineering': Frame,
  'bim-and-mep': Wind,
  'gis-and-land-survey': MapPinned,
  'product-design-and-3d-printing': Box,
  'it-and-programming': Code,
};

/** Horizontal program cards with a progress bar and prev / next arrows. */
export function ProgramCarousel({ items }: { items: CarouselItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function go(dir: 1 | -1) {
    const next = Math.min(items.length - 1, Math.max(0, active + dir));
    setActive(next);
    const el = track.current?.children[next] as HTMLElement | undefined;
    if (el && track.current) {
      track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft, behavior: 'smooth' });
    }
  }

  const progress = ((active + 1) / items.length) * 100;

  return (
    <div>
      <div
        ref={track}
        className="flex snap-x gap-5 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((p, i) => {
          const Icon = ICONS[p.slug] ?? Layers;
          const on = i === active;
          return (
            <Link
              key={p.slug}
              href={`/programs/${p.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={cn(
                'group relative flex h-[320px] w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl p-7 transition-all duration-300',
                on
                  ? 'bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-lift'
                  : 'border border-slate-200 bg-white text-slate-900 hover:border-brand-200',
              )}
            >
              <div
                className={cn(
                  'pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full transition-opacity',
                  on ? 'bg-white/10 opacity-100' : 'opacity-0',
                )}
              />
              <LiveTag className={cn('absolute right-5 top-5', on && 'bg-ink-900')}>Live classes</LiveTag>
              <span
                className={cn(
                  'grid h-12 w-12 place-items-center rounded-2xl transition-colors',
                  on ? 'bg-white/15 text-white' : 'bg-brand-50 text-brand-600',
                )}
              >
                <Icon size={22} />
              </span>
              <h3 className="mt-auto font-display text-[19px] font-bold">{p.name}</h3>
              <p
                className={cn(
                  'mt-2 line-clamp-3 text-[13.5px] leading-relaxed',
                  on ? 'text-brand-100' : 'text-slate-500',
                )}
              >
                {p.body}
              </p>
              <span
                className={cn(
                  'mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold transition-all group-hover:gap-2.5',
                  on ? 'text-white' : 'text-brand-600',
                )}
              >
                Explore program <ArrowRight size={14} />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-4">
        <div className="relative h-1 w-48 overflow-hidden rounded-full bg-slate-200">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-brand-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="ml-auto flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              onClick={() => go(dir)}
              disabled={dir === -1 ? active === 0 : active === items.length - 1}
              aria-label={dir === -1 ? 'Previous program' : 'Next program'}
              className="grid h-11 w-11 place-items-center rounded-full border border-slate-300 text-slate-700 transition hover:border-brand-600 hover:bg-brand-600 hover:text-white disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-transparent disabled:hover:text-slate-700"
            >
              {dir === -1 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
