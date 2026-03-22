import { routerMap } from './routerMap';
import type { Page } from './type';
import { createSafeLazy } from '@slt/biz-ui';

const singleRoutes: Page[] = [
  {
    name: routerMap.marketHome.name,
    route: routerMap.marketHome.route,
    component: createSafeLazy(() => import('@/pages/marketHome/MarketHome')),
  },
  {
    name: routerMap.marketSearch.name,
    route: routerMap.marketSearch.route,
    component: createSafeLazy(
      () => import('@/pages/marketSearch/MarketSearch'),
    ),
  },
  {
    name: routerMap.goodsDetail.name,
    route: routerMap.goodsDetail.route,
    component: createSafeLazy(() => import('@/pages/goodsDetail/GoodsDetail')),
  },
  {
    name: routerMap.myCollection.name,
    route: routerMap.myCollection.route,
    component: createSafeLazy(
      () => import('@/pages/myCollection/MyCollection'),
    ),
  },
  {
    name: routerMap.notFound.name,
    route: routerMap.notFound.route,
    component: createSafeLazy(
      () => import('@/pages/notFoundScreen/NotFoundScreen'),
    ),
  },
  {
    name: routerMap.authorizeSuccess.name,
    route: routerMap.authorizeSuccess.route,
    component: createSafeLazy(
      () => import('@/pages/authorizeSuccess/AuthorizeSuccess'),
    ),
  },
  {
    name: routerMap.goodsCandidatePool.name,
    route: routerMap.goodsCandidatePool.route,
    component: createSafeLazy(
      () => import('@/pages/goodsCandidatePool/GoodsCandidatePoolScreen'),
    ),
  },
  {
    name: routerMap.contentZone.name,
    route: routerMap.contentZone.route,
    component: createSafeLazy(
      () => import('@/pages/contentZone/ContentZoneScreen'),
    ),
  },
  {
    name: routerMap.supplierDistributionMall.name,
    route: routerMap.supplierDistributionMall.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/supplierDistributionMall/SupplierDistributionMallScreen'
        ),
    ),
  },
];

export default singleRoutes;
