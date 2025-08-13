import WithSpinner from '@components/common/with-spinner';
import { useAuth } from '@lib/context/auth-context';
import { useRouter } from 'next/navigation';
import { ComponentType, useEffect, useState } from 'react';

const withAuth = <P extends object>(WrappedComponent: ComponentType<P>) => {
  const ProtectedRoute = (props: P) => {
    const { isAuthenticated, checkAuthStatus } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const verifyAuthentication = async () => {
        setLoading(true);
        const authStatus = await checkAuthStatus();
        if (!authStatus) {
          router.push('/sign-in');
        }
        setLoading(false);
      };

      verifyAuthentication();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) {
      return <WithSpinner isLoading={true} />;
    }

    if (!isAuthenticated) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };

  ProtectedRoute.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return ProtectedRoute;
};

withAuth.displayName = 'withAuth';

export default withAuth;
