import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

/** Shield logo with the company name beside it. `light` is for dark backgrounds. */
export function Logo({ light, large }: { light?: boolean; large?: boolean }) {
  return (
    <Link prefetch={false} href="/" className="group flex shrink-0 items-center gap-3">
      <Image
        src={light ? '/logo-light.png' : '/logo.png'}
        alt=""
        width={475}
        height={480}
        sizes="96px"
        priority={!light}
        className={cn(
          'w-auto transition group-hover:scale-105',
          large ? 'h-24' : 'h-12 sm:h-[60px]',
        )}
      />
      <span className="leading-none">
        <span
          className={cn(
            'block font-wordmark uppercase tracking-[0.01em]',
            large ? 'text-[30px]' : 'text-[21px] sm:text-[25px]',
            light ? 'text-white' : 'text-brand-500',
          )}
        >
          CADD Software
        </span>
        <span
          className={cn(
            'mt-1.5 block font-bold uppercase',
            large ? 'text-[11.5px] tracking-[0.05em]' : 'text-[8.5px] tracking-[0.04em] sm:text-[10px]',
            light ? 'text-slate-300' : 'text-ink-900 dark:text-white',
          )}
        >
          Training Services Pvt. Ltd.
        </span>
      </span>
    </Link>
  );
}
