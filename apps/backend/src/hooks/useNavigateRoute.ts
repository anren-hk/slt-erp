import { generateRoute } from '@slt/utils';
import type { NavigateOptions } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { routerMap } from '../router/routerMap';
export const useNavigateRoute = () => {
  const navigate = useNavigate();

  const navigateRoute = (
    route: string,
    params?: Record<string, any>,
    options?: NavigateOptions,
  ) => {
    navigate(generateRoute(route, params), options);
  };

  const navigateBack = (delta = -1) => {
    navigate(delta);
  };
  return {
    navigateBack,
    navigateRoute,
  };
};
