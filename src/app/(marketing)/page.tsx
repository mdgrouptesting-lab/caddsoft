import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpenCheck,
  Compass,
  CreditCard,
  GraduationCap,
  Handshake,
  Layers,
  MonitorPlay,
  MousePointerClick,
  Rocket,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { helpCards, partnerNetworks, site } from '@/content/site';
import { fetchPrograms } from '@/lib/programs';
import { HeroCarousel } from '@/components/site/HeroCarousel';
import { ProgramCarousel } from '@/components/site/ProgramCarousel';
import { LiveClasses } from '@/components/site/LiveClasses';
import { FeaturedCourses } from '@/components/site/FeaturedCourses';
import { DraftingGraphic } from '@/components/site/HeroGraphics';

/* Shared layout helpers ---------------------------------------------------- */
const wrap = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8';
const eyebrow =
  'inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-brand-700';
const h2 =
  'mt-4 text-balance font-display text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-slate-900 sm:text-[40px]';
const lead = 'text-[16px] leading-relaxed text-slate-600';

const statsFor = (programCount: number) => [
  { icon: Layers, value: '19+', label: 'Software solutions taught' },
  { icon: GraduationCap, value: String(programCount), label: 'Specialised programs' },
  { icon: BookOpenCheck, value: '100%', label: 'Practical, project-based' },
  { icon: Award, value: 'Intl.', label: 'Recognised certificate' },
];

const SOFTWARE = [
  'AutoCAD',
  'Revit',
  'StaadPro',
  'ETABS',
  'SAP 2000',
  '3ds Max',
  'SketchUp',
  'SolidWorks',
  'CATIA',
  'ANSYS',
  'Creo',
  'Inventor',
  'Primavera',
  'MS Project',
  'AutoCAD Electrical',
  'MXROAD',
];

const STEPS = [
  {
    icon: MousePointerClick,
    title: 'Choose a course',
    body: 'Browse the catalog, watch free preview lessons and pick the course that fits your goal.',
  },
  {
    icon: CreditCard,
    title: 'Pay by UPI',
    body: 'Scan the QR or use the UPI ID, then submit your UTR number and payment screenshot.',
  },
  {
    icon: ShieldCheck,
    title: 'Get verified',
    body: 'Our team verifies your payment within 24 working hours and unlocks every lesson.',
  },
  {
    icon: MonitorPlay,
    title: 'Learn & get certified',
    body: 'Learn at your own pace, track your progress and earn a hologram-verified certificate.',
  },
];

const HELP_ICONS = { Compass, Rocket, Handshake } as const;

const WHY = [
  {
    icon: Layers,
    title: 'Industry software',
    body: 'Hands-on training on AutoCAD, Revit, StaadPro, ETABS, SolidWorks, CATIA, Primavera and more.',
  },
  {
    icon: Users,
    title: 'Qualified instructors',
    body: 'Learn from experienced faculty who bring real project practice into every class.',
  },
  {
    icon: BookOpenCheck,
    title: 'Project-based learning',
    body: 'Class room activities supplemented by practice sessions, projects and world class course material.',
  },
  {
    icon: Award,
    title: 'Recognised certificate',
    body: 'Hologram-verified CADD Software International Certificate — a true testimony of skill.',
  },
];

export default async function HomePage() {
  const programs = await fetchPrograms();

  return (
    <div className="bg-white text-slate-900 antialiased">
      <HeroCarousel />

      {/* ============================================================ STATS */}
      <section className="relative z-10 -mt-14">
        <div className={wrap}>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 shadow-soft lg:grid-cols-4">
            {statsFor(programs.length).map((s) => (
              <div key={s.label} className="flex items-center gap-4 bg-white p-5 sm:p-7">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift">
                  <s.icon size={20} />
                </span>
                <div>
                  <p className="font-display text-[26px] font-bold lining-nums leading-none tracking-tight sm:text-[30px]">
                    {s.value}
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-snug text-slate-500 sm:text-[13.5px]">
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LiveClasses
        title="Live classes for every course and program"
        body="Learn AutoCAD, Revit, StaadPro, SolidWorks and more in a live class with our faculty. Pick any course or program we teach and join."
        programs={programs.map((p) => p.name)}
      />

      {/* ========================================================= SOFTWARE */}
      <section className="py-14 sm:py-16">
        <p className="text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Software you will master
        </p>
        <div className="mask-fade-x mt-6 overflow-hidden">
          <ul className="flex w-max animate-marquee gap-3 motion-reduce:animate-none">
            {[...SOFTWARE, ...SOFTWARE].map((s, i) => (
              <li
                key={`${s}-${i}`}
                aria-hidden={i >= SOFTWARE.length}
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-[14.5px] font-semibold text-slate-700"
              >
                <span className="h-2 w-2 rounded-full bg-gradient-to-br from-brand-500 to-brand-700" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ========================================================== COURSES */}
      <section className="bg-slate-50 py-16 sm:py-24">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className={eyebrow}>Online courses</span>
              <h2 className={h2}>Start learning today</h2>
              <p className={`${lead} mt-4`}>
                Every course is taught in live classes and as recorded videos. Join live with our
                faculty, or enroll online and learn at your own pace.
              </p>
            </div>
            <Link
              href="/courses"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800 transition hover:border-brand-500 hover:text-brand-700"
            >
              View all courses <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-12">
            <FeaturedCourses />
          </div>
        </div>
      </section>

      {/* ===================================================== HOW IT WORKS */}
      <section className="py-16 sm:py-24">
        <div className={wrap}>
          <div className="mx-auto max-w-2xl text-center">
            <span className={eyebrow}>How it works</span>
            <h2 className={h2}>From enrollment to certificate in four steps</h2>
          </div>
          <div className="relative mt-14">
            <div
              aria-hidden
              className="absolute left-[12%] right-[12%] top-[60px] hidden h-px bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 lg:block"
            />
          <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative rounded-3xl border border-slate-200 bg-white p-7 text-center transition hover:-translate-y-1 hover:shadow-soft"
              >
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift">
                  <s.icon size={26} />
                  <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-[12px] font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-6 font-display text-[18px] font-bold">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{s.body}</p>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </section>

      {/* ========================================================= PROGRAMS */}
      <section className="overflow-hidden bg-slate-50 py-16 sm:py-24">
        <div className={wrap}>
          <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-end">
            <div>
              <span className={eyebrow}>Classroom programs</span>
              <h2 className={h2}>Programs for every engineering field</h2>
            </div>
            <p className={lead}>
              Every discipline has unique design challenges. That&apos;s why we offer customised
              programs for a wide range of streams.
            </p>
          </div>
          <div className="mt-12">
            <ProgramCarousel
              items={programs.map((p) => ({ slug: p.slug, name: p.name, body: p.intro[0] ?? '' }))}
            />
          </div>
        </div>
      </section>

      {/* ========================================================== WHY US */}
      <section className="py-16 sm:py-24">
        <div className={`${wrap} grid items-center gap-14 lg:grid-cols-2`}>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-100 via-white to-slate-200" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-soft">
              <Image
                src="/cadd1.jpg"
                alt="Student working on a CAD drawing"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/25 to-transparent" />
            </div>
            <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:left-8">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <BadgeCheck size={22} />
              </span>
              <div>
                <p className="text-[14px] font-bold">Hologram-verified</p>
                <p className="text-[12.5px] text-slate-500">International certificate</p>
              </div>
            </div>
            <div className="absolute -right-3 top-6 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:flex">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-50 text-accent-700">
                <ShieldCheck size={22} />
              </span>
              <div>
                <p className="text-[14px] font-bold">Govt. registered</p>
                <p className="text-[12.5px] text-slate-500">MSME · ASCB · IRQAO</p>
              </div>
            </div>
          </div>

          <div>
            <span className={eyebrow}>Why choose us</span>
            <h2 className={h2}>Reliable, practical training that builds careers</h2>
            <p className={`${lead} mt-4`}>
              Whether you need to start a design career, upgrade your skills, or prepare for a job
              in engineering, we&apos;re here to help you achieve your goals with precision and
              speed.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {WHY.map((w) => (
                <div key={w.title} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <w.icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-display text-[16px] font-bold">{w.title}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{w.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================== WHAT WE HELP YOU DO */}
      <section className="bg-slate-100 py-16 sm:py-24">
        <div className={wrap}>
          <h2 className={`${h2} mt-0 text-center`}>What we help you do</h2>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {helpCards.map((c) => {
              const Icon = HELP_ICONS[c.icon];
              return (
                <article key={c.title} className="flex flex-col rounded-3xl bg-white p-8">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-white">
                    <Icon size={26} />
                  </span>
                  <h3 className="mt-6 font-display text-[20px] font-bold leading-snug">{c.title}</h3>
                  <p className="mb-7 mt-3 text-[15px] leading-relaxed text-slate-600">{c.body}</p>
                  <Link
                    href={c.cta.href}
                    className="mt-auto inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-brand-600 px-5 text-[14.5px] font-semibold text-white transition hover:bg-brand-700"
                  >
                    {c.cta.label} <ArrowRight size={15} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================= PARTNER NETWORKS */}
      <section className="py-16 sm:py-20">
        <div className={`${wrap} text-center`}>
          <h2 className={`${h2} mt-0`}>Our partner networks</h2>
          <ul className="mt-9 flex flex-wrap justify-center gap-6">
            {partnerNetworks.map((p) => (
              <li key={p.name} className="overflow-hidden rounded-2xl border border-slate-200">
                <Image src={p.logo} alt={p.name} width={p.width} height={p.height} className="h-auto w-[300px]" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================================================= CTA */}
      <section className="pb-20 sm:pb-24">
        <div className={wrap}>
          <div className="relative isolate overflow-hidden rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-slate-100 px-7 py-14 sm:px-14 sm:py-16">
            <div className="absolute inset-0 -z-10 bg-grid-light [background-size:40px_40px]" />
            <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-200/60 blur-[100px]" />
            <div className="absolute -bottom-24 left-10 -z-10 h-72 w-72 rounded-full bg-slate-200/70 blur-[100px]" />
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_300px]">
              <div>
                <h2 className="text-balance font-display text-[28px] font-bold leading-tight text-slate-900 sm:text-[38px]">
                  Ready to move your engineering career forward?
                </h2>
                <p className="mt-3 max-w-xl text-[16px] text-slate-600">
                  Talk to our advisors on {site.phones[0]} ({site.phoneHours}) or create your free
                  account and start with a preview lesson.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/register"
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 text-[15px] font-semibold text-white shadow-lift transition hover:bg-brand-700"
                  >
                    Enroll Now <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-[15px] font-semibold text-slate-800 transition hover:border-brand-500 hover:text-brand-700"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
              <DraftingGraphic className="hidden w-full lg:block" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
