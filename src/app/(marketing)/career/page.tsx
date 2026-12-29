import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { EnquiryForm } from '@/components/site/EnquiryForm';
import { LinkButton, Section, SectionHeading } from '@/components/ui';
import { careerCourseOptions, eventPhotos, foundationBanner, visionMission } from '@/content/site';

export const metadata: Metadata = {
  title: 'Career',
  description: foundationBanner.body,
};

export default function CareerPage() {
  return (
    <>
      <PageHero
        title="Kickstart Your Career"
        subtitle="Build your career with knowledge and a thoughtful plan. Our advisors are here to help you make effective career decisions and to gain the confidence of knowing you are building a successful future."
        crumbs={[{ label: 'Career' }]}
      />

      <Section className="pb-14 sm:pb-16 lg:pb-16">
        <div className="container">
          <SectionHeading
            title="Moments from CADD Software"
            description="Our students and team at the 2019 State Level Designing Competition and on stage."
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventPhotos.map((p) => (
              <li key={p.src} className="relative aspect-[9/5] overflow-hidden rounded-2xl bg-slate-200">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <LinkButton href="#register" size="lg">
              Register your Query <ArrowDown size={16} />
            </LinkButton>
          </div>
        </div>
      </Section>

      <Section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40">
        <div className="container">
          <SectionHeading
            eyebrow="What We Stand For"
            title="Vision, Mission and Commitment"
          />
          <div className="grid gap-6 lg:grid-cols-3">
            {visionMission.map((v) => (
              <article key={v.title} className="surface p-7">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {v.title}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {v.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section id="register" className="scroll-mt-20">
        <div className="container grid items-start gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-balance font-display text-3xl font-bold leading-tight text-slate-900 dark:text-white">
              {foundationBanner.title}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
              {foundationBanner.body}
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  t: 'Placement assistance',
                  d: 'We help you present your project work and skills to hiring partners.',
                },
                {
                  t: 'Internationally recognized certificate',
                  d: 'Hologram-verified CADD Software International Certificate on completion.',
                },
                {
                  t: 'Part time employment opportunities',
                  d: 'Opportunities during your higher studies, so you earn while you learn.',
                },
              ].map((x) => (
                <div key={x.t} className="surface p-5">
                  <h3 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
                    {x.t}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] text-slate-600 dark:text-slate-400">{x.d}</p>
                </div>
              ))}
            </div>
          </div>

          <EnquiryForm
            options={[...careerCourseOptions]}
            source="career"
            title="Register your Query"
            submitLabel="REGISTER"
          />
        </div>
      </Section>
    </>
  );
}
