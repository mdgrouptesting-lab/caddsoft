import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/site/PageHero';
import { CourseCatalog } from '@/components/site/CourseCatalog';
import { LiveClasses, LiveStrip } from '@/components/site/LiveClasses';
import { fetchPrograms } from '@/lib/programs';
import { PageLoader, Section } from '@/components/ui';

export const metadata: Metadata = {
  title: 'All Courses',
  description:
    'Live classes and online courses from CADD Software — Civil, Mechanical, Electrical, Architecture and Project Management. Buy online and start learning after payment verification.',
};

export default async function CoursesPage() {
  const programs = await fetchPrograms();

  return (
    <>
      <PageHero
        title="Courses & Programs"
        subtitle="Join any course as a live class, or buy it online and learn from recorded lessons. Pay by UPI, upload your payment proof, and your lessons unlock as soon as our team verifies it."
        crumbs={[{ label: 'Courses' }]}
      />

      <Section className="pb-6 sm:pb-8 lg:pb-10">
        <div className="container">
          <LiveStrip
            title="Every course here is also taught live"
            body="Choose any course and learn it in a live class with our faculty."
          />
          <Suspense fallback={<PageLoader label="Loading courses…" />}>
            <CourseCatalog />
          </Suspense>
        </div>
      </Section>

      <LiveClasses
        title="Take any of these courses in a live class"
        body="Found a course you like? Learn it live with our faculty instead of on your own."
        programs={programs.map((p) => p.name)}
      />
    </>
  );
}
