import { lazy } from 'react';
import type { Page } from './type';
import { routerMap } from './routerMap';

const withoutLoginRoutes: Page[] = [
  {
    name: routerMap.login.name,
    route: routerMap.login.route,
    component: lazy(() => import('@/pages/login/Login')),
  },
];

export const backendWithoutLoginRouteList = withoutLoginRoutes.map(
  (r) => r.route,
);
export default withoutLoginRoutes;
