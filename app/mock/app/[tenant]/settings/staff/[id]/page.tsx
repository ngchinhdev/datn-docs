import { notFound } from 'next/navigation';
import { fixtureBySlug } from '@/mock/selection';
import { StaffProfileScreen } from './staff-profile-screen';

export default async function StaffProfilePage({
  params,
}: PageProps<'/mock/app/[tenant]/settings/staff/[id]'>) {
  const { tenant, id } = await params;
  if (!fixtureBySlug(tenant)) notFound();
  return <StaffProfileScreen key={`${tenant}-${id}`} tenantSlug={tenant} memberId={id} />;
}
