'use client';

import { RoleGuard } from '../../../components/auth/RoleGuard';
import { JobForm } from '../../../components/jobs/JobForm';
import { AppHeader } from '../../../components/layout/AppHeader';

export default function NewJobPage() {
  return (
    <RoleGuard allowedRole="EMPLOYER">
      <AppHeader />
      <JobForm mode="create" />
    </RoleGuard>
  );
}
