import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';

import { Spinner } from '@/components/common/spinner';
import { useSession } from '@/context/session';

/* Se importa igual que en el router: si aquí se importara de forma estática,
   la portada entraría en el paquete principal y la pagarían también quienes
   ya tienen sesión y nunca la van a ver. */
const WelcomePage = lazy(() => import('@/pages/welcome'));

const FullScreenSpinner = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Spinner />
  </div>
);

export function HomeGate() {
  const { isAuthenticated, isLoading, onboardingPending } = useSession();

  if (isLoading) return <FullScreenSpinner />;

  if (!isAuthenticated) {
    return (
      <Suspense fallback={<FullScreenSpinner />}>
        <WelcomePage />
      </Suspense>
    );
  }

  return <Navigate to={onboardingPending ? '/register/community' : '/home'} replace />;
}
