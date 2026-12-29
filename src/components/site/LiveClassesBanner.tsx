import Link from 'next/link';
import { ArrowRight, Video } from 'lucide-react';

/** Home page call-out that sends visitors straight to the course list. */
export function LiveClassesBanner() {
  return (
    <section className="pt-14 sm:pt-16">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <Link
          href="/courses"
          className="group relative isolate flex flex-col items-center gap-8 overflow-hidden md:gap-14 rounded-[2rem] bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 px-7 py-12 text-center text-white shadow-lift transition hover:-translate-y-1 sm:px-14 md:flex-row md:text-left"
        >
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-grid-dark [background-size:40px_40px]"
          />
          <span aria-hidden className="relative grid h-36 w-36 shrink-0 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/30 [animation-duration:2.2s] motion-reduce:animate-none" />
            <span className="absolute inset-3 rounded-full bg-brand-500/35" />
            <span className="relative grid h-24 w-24 place-items-center rounded-full bg-brand-500 shadow-lift transition duration-300 group-hover:scale-110">
              <Video size={42} />
            </span>
          </span>
          <span className="flex-1">
            <span className="block font-display text-[30px] font-bold leading-tight sm:text-[42px]">
              Join the live classes
            </span>
            <span className="mt-3 block max-w-xl text-[16px] leading-relaxed text-slate-300">
              Choose your course and learn AutoCAD, Revit, SolidWorks and more with our faculty.
            </span>
          </span>
          <span className="inline-flex h-14 shrink-0 items-center gap-2 rounded-2xl bg-accent-700 px-8 text-[16px] font-bold text-white transition group-hover:bg-accent-600">
            Join now <ArrowRight size={18} />
          </span>
        </Link>
      </div>
    </section>
  );
}
