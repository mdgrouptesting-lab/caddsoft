import type { Metadata } from 'next';
import { ArrowDown, BadgeCheck, CheckCircle2, LifeBuoy, PackageCheck, Phone, Users } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { FranchiseForm } from '@/components/site/FranchiseForm';
import { LinkButton, Section, SectionHeading } from '@/components/ui';
import { franchiseBenefits, site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Free Franchise Opportunities',
  description:
    'Apply for a CADD Software Training Services franchise at free of cost. Franchise support, brand name, lower inventory prices and easier staff recruiting.',
};

const ICONS = { LifeBuoy, BadgeCheck, PackageCheck, Users } as const;

export default function FranchisePage() {
  return (
    <>
      <PageHero
        title="Free Franchise Opportunities"
        subtitle="We support you in finding the best talent. We provide the training of our method of training in full and support you in any barrier along the way."
        crumbs={[{ label: 'Franchise' }]}
      />

      <Section>
        <div className="container">
          <SectionHeading
            title="In business for yourself, but not by yourself"
            description={
              <LinkButton href="#apply" size="lg" className="mt-3">
                Apply for Franchise @ Free of Cost <ArrowDown size={16} />
              </LinkButton>
            }
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {franchiseBenefits.map((b) => {
              const Icon = ICONS[b.icon];
              return (
                <article
                  key={b.title}
                  className="group surface relative overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift"
                >
                  <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/10 transition-transform duration-500 group-hover:scale-150" />
                  <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift">
                    <Icon size={22} />
                  </span>
                  <h3 className="relative mt-5 font-display text-base font-bold text-slate-900 dark:text-white">
                    {b.title}
                  </h3>
                  <p className="relative mt-2.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {b.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </Section>

      <Section id="apply" className="scroll-mt-20 bg-ink-800">
        <div className="container grid items-start gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div className="text-white lg:sticky lg:top-28">
            <h2 className="font-display text-[34px] font-bold leading-[1.1] sm:text-[44px]">
              Our franchise benefits
            </h2>
            <ul className="mt-7 space-y-3.5">
              {franchiseBenefits.map((b) => (
                <li key={b.title} className="flex items-center gap-3 text-[16.5px] font-medium">
                  <CheckCircle2 size={20} className="shrink-0 text-accent-400" />
                  {b.title}
                </li>
              ))}
            </ul>
            <p className="mt-9 text-[15px] text-slate-300">Talk to us about a franchise</p>
            {site.phones.map((p) => (
              <a
                key={p}
                href={`tel:${p.replace(/[^+\d]/g, '')}`}
                className="mt-2 flex w-fit items-center gap-2.5 text-[18px] font-bold hover:underline"
              >
                <Phone size={17} /> {p}
              </a>
            ))}
          </div>
          <FranchiseForm />
        </div>
      </Section>
    </>
  );
}
