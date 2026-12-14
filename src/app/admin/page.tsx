import type { Metadata } from 'next';
import { getDb } from '@/db/client';
import { getCurrentAdmin } from '@/lib/security/auth';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin CMS',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const db = await getDb();
  const admin = await getCurrentAdmin(db);

  const initialUser =
    admin && (!admin.mfaEnabled || admin.mfaVerified)
      ? { id: admin.userId, email: admin.email, displayName: admin.displayName, role: admin.role, mfaEnabled: admin.mfaEnabled }
      : null;

  return (
    <AdminDashboardClient
      initialUser={initialUser}
      initialMfaPending={Boolean(admin && admin.mfaEnabled && !admin.mfaVerified)}
    />
  );
}
