import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { LiveClasses, LiveStrip } from '@/components/site/LiveClasses';
import { ProgramDirectory } from '@/components/site/ProgramDirectory';
import { Section } from '@/components/ui';
import { fetchPrograms } from '@/lib/programs';

export const metadata: Metadata = {
  title: 'Programs',
  description: 'Every CADD Software program with live classes and the online courses that belong to it.',
};

export default async function ProgramsPage() {
  const programs = await fetchPrograms();

  return (
    <>
      <PageHero
        title="Programs"
        subtitle="Every program is taught in live classes. Pick one to see the courses inside it. Every course has a free lesson you can watch without signing in."
        crumbs={[{ label: 'Programs' }]}
      />
      <Section className="pb-6 sm:pb-8 lg:pb-10">
        <div className="container">
          <LiveStrip
            title="Live classes in every program"
            body="Civil, mechanical, electrical, architecture and more, taught live by our faculty."
          />
          <ProgramDirectory
            programs={programs.map((p) => ({ slug: p.slug, name: p.name, body: p.intro[0] ?? '' }))}
          />
        </div>
      </Section>

      <LiveClasses
        title="Join the live classes for your program"
        body="Choose your program or a single course from it, and learn live with our faculty."
        programs={programs.map((p) => p.name)}
      />
    </>
  );
}
