import { useCallback } from 'react';
import { NotFoundComponent } from '@slt/base-ui';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';

const NotFoundScreen = () => {
  const { navigateRoute } = useNavigateRoute();

  const handleTimeElapsed = useCallback(() => {
    navigateRoute('/', {}, { replace: true });
  }, [navigateRoute]);
  return <NotFoundComponent onTimeElapsed={handleTimeElapsed} />;
};

export default NotFoundScreen;
