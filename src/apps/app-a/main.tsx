import { AuthGuard } from '@/shared/auth/auth.guard';
import { Outlet } from '@umijs/max';
import { AppLayout } from './layouts/AppLayout';

export default function AppMain() {
  return (
    <AuthGuard>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </AuthGuard>
  );
}
