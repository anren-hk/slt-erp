import { routerMap } from './routerMap';
import type { Page } from './type';
import { createSafeLazy } from '@slt/biz-ui';

const withoutLoginRoutes: Page[] = [
  {
    name: routerMap.login.name,
    route: routerMap.login.route,
    component: createSafeLazy(() => import('@/pages/login/Login')),
  },
  {
    name: routerMap.register.name,
    route: routerMap.register.route,
    component: createSafeLazy(() => import('@/pages/register/Register')),
  },
  {
    name: routerMap.clientShareBill.name,
    route: routerMap.clientShareBill.route,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/clientShareBill'),
    ),
  },
  {
    name: routerMap.providerShareBill.name,
    route: routerMap.providerShareBill.route,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/providerShareBill'),
    ),
  },
  {
    name: routerMap.clientStatementShare.name,
    route: routerMap.clientStatementShare.route,
    component: createSafeLazy(
      () => import('@/pages/statement/ClientStatementShare'),
    ),
  },
  {
    name: routerMap.supplierStatementShare.name,
    route: routerMap.supplierStatementShare.route,
    component: createSafeLazy(
      () => import('@/pages/statement/SupplierStatementShare'),
    ),
  },
  {
    name: routerMap.freeLogin.name,
    route: routerMap.freeLogin.route,
    component: createSafeLazy(
      () => import('@/pages/login/FreeLogin/FreeLogin'),
    ),
  },
  {
    name: routerMap.realNameAuthNoLogin.name,
    route: routerMap.realNameAuthNoLogin.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/realNameAuthentication/realNameAuthNoLogin/RealNameAuthNoLogin'
        ),
    ),
  },
];

export const erpWithoutLoginRouteList = withoutLoginRoutes.map((r) => r.route);

export default withoutLoginRoutes;
