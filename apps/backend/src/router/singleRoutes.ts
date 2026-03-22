import { lazy } from 'react';
import { routerMap } from './routerMap';
import type { Page } from './type';

const singleRoutes: Page[] = [
  {
    // 菜单内 404 页面
    name: routerMap.notFound.name,
    route: routerMap.notFound.route,
    component: lazy(() => import('@/pages/notFoundScreen/NotFoundScreen')),
  },
];

export default singleRoutes;
