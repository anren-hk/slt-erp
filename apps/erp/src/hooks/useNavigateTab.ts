import { getRouter } from '@/router/router';
import { getFullRoute } from '@/router/helper';
import { useActions } from '@/store/system';
import type { NavigateOptions } from '@/store/type';
import { useCallback, useEffect } from 'react';

export const useNavigateTab = () => {
  const { setNavigate } = useActions();

  const navigateTab = useCallback(
    (route: string, options?: NavigateOptions) => {
      const { search, replace } = options || {};

      const path = getFullRoute(route, search);
      const navigate = getRouter()?.navigate;
      navigate?.(path, { replace });
    },
    [],
  );

  useEffect(() => {
    setNavigate(navigateTab);
  }, [navigateTab, setNavigate]);
};
