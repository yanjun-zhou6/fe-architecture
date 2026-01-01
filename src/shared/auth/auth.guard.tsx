import React from 'react';
import { TokenStore } from './token.store';

function LoginRedirect() {
  React.useEffect(() => {
    window.location.href = '/login';
  }, []);

  return <div>Redirecting to login...</div>;
}

// Route protection HOC that applies at app layout boundaries
interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ComponentType;
}

export function AuthGuard({ children, fallback: Fallback }: AuthGuardProps) {
  const isAuthenticated = TokenStore.isAuthenticated();

  if (!isAuthenticated) {
    return Fallback ? <Fallback /> : <LoginRedirect />;
  }

  return <>{children}</>;
}
