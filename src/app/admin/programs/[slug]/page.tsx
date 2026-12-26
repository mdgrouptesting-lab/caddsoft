import { ProgramEditor } from '@/components/dashboard/ProgramEditor';

export default async function AdminProgramEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProgramEditor programSlug={slug} />;
}
