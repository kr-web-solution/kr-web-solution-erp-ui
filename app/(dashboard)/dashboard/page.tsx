import { fetchDashboardSummary } from '@/lib/api/server';
import { DashboardView } from './DashboardView';

export default async function DashboardPage() {
  const initialSummary = await fetchDashboardSummary('month');
  return <DashboardView initialSummary={initialSummary} />;
}
