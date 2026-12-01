import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminSession } from '../features/acceso/auth';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const s = useAdminSession();
  if (s === 'loading') return <div className="panel"><p className="p-main p-sub">Cargando…</p></div>;
  if (s === 'out') return <Navigate to="/" replace />;
  return <>{children}</>;
}
