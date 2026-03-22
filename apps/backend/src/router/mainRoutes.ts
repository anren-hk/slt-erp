import { routerMap } from './routerMap';
import type { Page } from './type';
import { createSafeLazy } from '@slt/biz-ui';

const mainRoutes: Page[] = [
  {
    name: routerMap.index.name,
    route: routerMap.index.route,
    authId: 3,
    component: createSafeLazy(() => import('@/pages/index/Index')),
  },
  {
    name: routerMap.importResult.name,
    route: routerMap.importResult.route,
    // TODO: 导入列表权限
    authId: 3,
    component: createSafeLazy(
      () => import('@/pages/importResultScreen/ImportResultScreen'),
    ),
  },
  {
    name: routerMap.exportResult.name,
    route: routerMap.exportResult.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/exportResultScreen/ExportResultScreen'),
    ),
  },
  {
    name: routerMap.dataInfoManagement.name,
    route: routerMap.dataInfoManagement.route,
    authId: 46,
    component: createSafeLazy(
      () => import('@/pages/dataInfoManagement/DataInfoManagement'),
    ),
  },
  {
    name: routerMap.staffInfo.name,
    route: routerMap.staffInfo.route,
    authId: 51,
    component: createSafeLazy(() => import('@/pages/staffInfo/StaffInfo')),
    addRoute: routerMap.staffInfoAdd.route,
  },
  {
    name: routerMap.staffInfoAdd.name,
    route: routerMap.staffInfoAdd.route,
    authId: 295,
    component: createSafeLazy(() => import('@/pages/staffAdd/StaffAdd')),
  },
  {
    name: routerMap.staffInfoEdit.name,
    route: routerMap.staffInfoEdit.route,
    authId: 297,
    component: createSafeLazy(() => import('@/pages/staffEdit/StaffEdit')),
  },
  {
    name: routerMap.staffInfoDetail.name,
    route: routerMap.staffInfoDetail.route,
    authId: 296,
    component: createSafeLazy(() => import('@/pages/staffDetail/StaffDetail')),
  },
  {
    name: routerMap.rolesManagement.name,
    route: routerMap.rolesManagement.route,
    authId: 52,
    component: createSafeLazy(
      () => import('@/pages/rolesManagement/RolesManagement'),
    ),
  },
  {
    name: routerMap.platformTypeManagement.name,
    route: routerMap.platformTypeManagement.route,
    authId: 53,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/platformTypeManagement/platformTypeList/PlatformTypeList'
        ),
    ),
  },
  {
    name: routerMap.addressManagement.name,
    route: routerMap.addressManagement.route,
    authId: 288,
    component: createSafeLazy(
      () => import('@/pages/addressManagement/addressList/AddressList'),
    ),
  },
  {
    name: routerMap.logisticsResourceManagement.name,
    route: routerMap.logisticsResourceManagement.route,
    authId: 54,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/logisticsResourceManagement/logisticsResourceList/LogisticsResourceList'
        ),
    ),
  },
  {
    name: routerMap.goodsTagMgmt.name,
    route: routerMap.goodsTagMgmt.route,
    authId: 50,
    component: createSafeLazy(
      () => import('@/pages/goodsTagMgmt/GoodsTagMgmtScreen'),
    ),
  },
  {
    name: routerMap.goodsCategoryMgmt.name,
    route: routerMap.goodsCategoryMgmt.route,
    authId: 49,
    component: createSafeLazy(
      () => import('@/pages/goodsCategoryMgmt/GoodsCategoryMgmtScreen'),
    ),
  },
  {
    name: routerMap.goodsMgmt.name,
    route: routerMap.goodsMgmt.route,
    authId: 47,
    component: createSafeLazy(
      () => import('@/pages/goodsMgmt/GoodsMgmtScreen'),
    ),
  },
  {
    name: routerMap.goodsSpuTypeMgmt.name,
    route: routerMap.goodsSpuTypeMgmt.route,
    authId: 48,
    component: createSafeLazy(
      () => import('@/pages/goodsSpuTypeMgmt/GoodsSpuTypeMgmtScreen'),
    ),
  },
  {
    name: routerMap.bookInfo.name,
    route: routerMap.bookInfo.route,
    authId: 45,
    component: createSafeLazy(() => import('@/pages/bookInfo/BookInfo')),
    addRoute: routerMap.bookInfoAdd.route,
  },
  {
    name: routerMap.bookInfoEdit.name,
    route: routerMap.bookInfoEdit.route,
    authId: 187,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/Edit')),
  },
  {
    name: routerMap.bookInfoAdd.name,
    route: routerMap.bookInfoAdd.route,
    authId: 186,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/Add')),
  },
  {
    name: routerMap.bookInfoView.name,
    route: routerMap.bookInfoView.route,
    authId: 185,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/View')),
  },
  {
    name: routerMap.customerManagement.name,
    route: routerMap.customerManagement.route,
    authId: 269,
    component: createSafeLazy(
      () => import('@/pages/customerManagement/CustomerManagementScreen'),
    ),
  },
  {
    name: routerMap.customerManagementDetail.name,
    route: routerMap.customerManagementDetail.route,
    authId: 285,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/customerManagementDetail/CustomerManagementDetailScreen'
        ),
    ),
  },
  {
    name: routerMap.platformGoodsMgmt.name,
    route: routerMap.platformGoodsMgmt.route,
    authId: 622,
    component: createSafeLazy(
      () => import('@/pages/platformGoodsMgmt/PlatformGoodsMgmt'),
    ),
  },
  {
    name: routerMap.customerTagMgmt.name,
    route: routerMap.customerTagMgmt.route,
    authId: 625,
    component: createSafeLazy(
      () => import('@/pages/customerTagMgmt/CustomerTagMgmtScreen'),
    ),
  },
  {
    name: routerMap.marketZoneMgmt.name,
    route: routerMap.marketZoneMgmt.route,
    authId: 619,
    component: createSafeLazy(
      () => import('@/pages/marketZoneMgmt/MarketZoneMgmtScreen'),
    ),
  },
  {
    name: routerMap.qimenDockingMgmt.name,
    route: routerMap.qimenDockingMgmt.route,
    authId: 623,
    component: createSafeLazy(
      () => import('@/pages/qimenDockingMgmt/QimenDockingMgmt'),
    ),
  },
  {
    name: routerMap.standardLogisticsTemplate.name,
    route: routerMap.standardLogisticsTemplate.route,
    authId: 656,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/standardLogisticsTemplate/logisticsTemplateList/LogisticsTemplateList'
        ),
    ),
  },
  {
    name: routerMap.systemLog.name,
    route: routerMap.systemLog.route,
    authId: 665,
    component: createSafeLazy(
      () => import('@/pages/systemLog/SystemLogScreen'),
    ),
  },
  {
    name: routerMap.clientFeedback.name,
    route: routerMap.clientFeedback.route,
    authId: 654,
    component: createSafeLazy(
      () => import('@/pages/clientFeedback/ClientFeedbackScreen'),
    ),
  },
  {
    name: routerMap.platformAnnouncementMgmt.name,
    route: routerMap.platformAnnouncementMgmt.route,
    authId: 664,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/platformAnnouncementMgmt/PlatformAnnouncementMgmtScreen'
        ),
    ),
  },
  {
    name: routerMap.addPlatformAnnouncement.name,
    route: routerMap.addPlatformAnnouncement.route,
    authId: 1014,
    component: createSafeLazy(
      () => import('@/pages/platformAnnouncementMgmt/addPlatformAnnouncement'),
    ),
  },
  {
    name: routerMap.editPlatformAnnouncement.name,
    route: routerMap.editPlatformAnnouncement.route,
    authId: 2037,
    component: createSafeLazy(
      () => import('@/pages/platformAnnouncementMgmt/editPlatformAnnouncement'),
    ),
  },
  {
    name: routerMap.customerAuth.name,
    route: routerMap.customerAuth.route,
    authId: 655,
    component: createSafeLazy(
      () => import('@/pages/customerAuth/CustomerAuth'),
    ),
  },
  {
    name: routerMap.realNameAuthDetail.name,
    route: routerMap.realNameAuthDetail.route,
    component: createSafeLazy(() => import('@/pages/customerAuth/AuthDetail')),
    authId: 983,
  },
  {
    name: routerMap.customerChargeCommissionStatistics.name,
    route: routerMap.customerChargeCommissionStatistics.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/customerChargeCommissionStatistics/CustomerChargeCommissionStatistics'
        ),
    ),
    authId: 6026,
  },
];

export default mainRoutes;
