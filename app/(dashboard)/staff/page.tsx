import { fetchStaffAdminHome } from '@/lib/api/server';
import { StaffAdminView } from './StaffAdminView';

export default async function StaffPage() {
  const initialHome = await fetchStaffAdminHome();
  return <StaffAdminView initialHome={initialHome} />;
}
