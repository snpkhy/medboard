'use client';

import { AppHeader } from '../../../widgets/AppHeader';
import { JobForm } from '../../../widgets/JobForm';
import { RoleGuard } from '../../../widgets/RoleGuard';

export default function NewJobPage() {
  return (
    <RoleGuard allowedRole="EMPLOYER">
      <AppHeader />
      <JobForm mode="create" />
    </RoleGuard>
  );
}
