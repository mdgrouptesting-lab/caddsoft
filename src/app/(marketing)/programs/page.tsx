import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { ProgramDirectory } from '@/components/site/ProgramDirectory';
import { Section } from '@/components/ui';
import { programs } from '@/content/programs';

export const metadata: Metadata = {
  title: 'Programs',
  description: 'Every CADD Software program and the online courses that belong to it.',
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        title="Programs"
        subtitle="Pick a program to see the courses inside it. Every course has a free lesson you can watch without signing in."
        crumbs={[{ label: 'Programs' }]}
      />
      <Section>
        <div className="container">
          <ProgramDirectory
            programs={programs.map((p) => ({ slug: p.slug, name: p.name, body: p.intro[0] }))}
          />
        </div>
      </Section>
    </>
  );
}
