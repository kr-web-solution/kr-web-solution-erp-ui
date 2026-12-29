import { fetchSettingsScreen } from '@/lib/api/server';
import { SettingsView } from './SettingsView';

export default async function SettingsPage() {
  const initialScreen = await fetchSettingsScreen();
  return <SettingsView initialScreen={initialScreen} />;
}
