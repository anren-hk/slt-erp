import { routerMap } from './routerMap';
import type { Page } from './type';
import { UserType } from '@slt/utils';
import { createSafeLazy } from '@slt/biz-ui';

const mainRoutes: Page[] = [
  {
    name: routerMap.index.name,
    route: routerMap.index.route,
    authId: 1,
    component: createSafeLazy(() => import('@/index/Index')),
  },
  {
    name: routerMap.importResult.name,
    route: routerMap.importResult.route,
    authId: -1,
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
    name: routerMap.distributorMgmt.name,
    route: routerMap.distributorMgmt.route,
    authId: 36,
    component: createSafeLazy(
      () => import('@/pages/distributorMgmt/DistributorMgmt'),
    ),
    addRoute: routerMap.distributorAdd.route,
    addRouteAuthId: '123',
  },
  {
    name: routerMap.distributorAdd.name,
    route: routerMap.distributorAdd.route,
    authId: 123,
    component: createSafeLazy(
      () => import('@/pages/distributorAdd/DistributorAdd'),
    ),
  },
  {
    name: routerMap.distributorEdit.name,
    route: routerMap.distributorEdit.route,
    authId: 258,
    component: createSafeLazy(
      () => import('@/pages/distributorEdit/DistributorEdit'),
    ),
  },
  {
    name: routerMap.supplierMgmt.name,
    route: routerMap.supplierMgmt.route,
    authId: 37,
    component: createSafeLazy(
      () => import('@/pages/supplierMgmt/SupplierMgmt'),
    ),
    addRoute: routerMap.supplierAdd.route,
    addRouteAuthId: '132',
  },
  {
    name: routerMap.supplierAdd.name,
    route: routerMap.supplierAdd.route,
    authId: 132,
    component: createSafeLazy(() => import('@/pages/supplierAdd/SupplierAdd')),
  },
  {
    name: routerMap.publisherManagement.name,
    route: routerMap.publisherManagement.route,
    authId: 6015,
    component: createSafeLazy(
      () => import('@/pages/publisherManagement/PublisherManagement'),
    ),
    addRoute: routerMap.publisherManagementAdd.route,
    addRouteAuthId: '2213',
  },
  {
    name: routerMap.supplierCostPrice.name,
    route: routerMap.supplierCostPrice.route,
    authId: 6019,
    component: createSafeLazy(
      () => import('@/pages/supplierCostPrice/SupplierCostPrice'),
    ),
  },
  {
    name: routerMap.priorityOfPriceValue.name,
    route: routerMap.priorityOfPriceValue.route,
    authId: 6036,
    component: createSafeLazy(
      () => import('@/pages/priorityOfPriceValue/PriorityOfPriceValue'),
    ),
  },
  {
    name: routerMap.publisherManagementAdd.name,
    route: routerMap.publisherManagementAdd.route,
    authId: 2213,
    component: createSafeLazy(
      () => import('@/pages/publisherManagementInfo/PublisherManagementAdd'),
    ),
  },
  {
    name: routerMap.publisherManagementEdit.name,
    route: routerMap.publisherManagementEdit.route,
    authId: 2214,
    component: createSafeLazy(
      () => import('@/pages/publisherManagementInfo/PublisherManagementEdit'),
    ),
  },
  {
    name: routerMap.supplierEdit.name,
    route: routerMap.supplierEdit.route,
    authId: 134,
    component: createSafeLazy(
      () => import('@/pages/supplierEdit/SupplierEdit'),
    ),
  },
  {
    name: routerMap.warehouseMgmt.name,
    route: routerMap.warehouseMgmt.route,
    authId: 38,
    component: createSafeLazy(
      () => import('@/pages/warehouseMgmt/WarehouseMgmt'),
    ),
    addRoute: routerMap.warehouseAdd.route,
    addRouteAuthId: '142',
  },
  {
    name: routerMap.warehouseAdd.name,
    route: routerMap.warehouseAdd.route,
    authId: 142,
    component: createSafeLazy(
      () => import('@/pages/warehouseAdd/WarehouseAdd'),
    ),
  },
  {
    name: routerMap.warehouseEdit.name,
    route: routerMap.warehouseEdit.route,
    authId: 143,
    component: createSafeLazy(
      () => import('@/pages/warehouseEdit/WarehouseEdit'),
    ),
  },
  {
    name: routerMap.staffInfo.name,
    route: routerMap.staffInfo.route,
    authId: 41,
    component: createSafeLazy(() => import('@/pages/staffInfo/StaffInfo')),
    addRoute: routerMap.staffInfoAdd.route,
    addRouteAuthId: '264',
  },
  {
    name: routerMap.staffInfoAdd.name,
    route: routerMap.staffInfoAdd.route,
    authId: 264,
    component: createSafeLazy(() => import('@/pages/staffAdd/StaffAdd')),
  },
  {
    name: routerMap.staffInfoEdit.name,
    route: routerMap.staffInfoEdit.route,
    authId: 294,
    component: createSafeLazy(() => import('@/pages/staffEdit/StaffEdit')),
  },
  {
    name: routerMap.staffInfoDetail.name,
    route: routerMap.staffInfoDetail.route,
    authId: 293,
    component: createSafeLazy(() => import('@/pages/staffDetail/StaffDetail')),
  },
  {
    name: routerMap.rolesManagement.name,
    route: routerMap.rolesManagement.route,
    authId: 42,
    component: createSafeLazy(
      () => import('@/pages/rolesManagement/RolesManagement'),
    ),
  },
  {
    name: routerMap.bookInfo.name,
    route: routerMap.bookInfo.route,
    authId: 27,
    component: createSafeLazy(() => import('@/pages/bookInfo/BookInfo')),
    addRoute: routerMap.bookInfoAdd.route,
    addRouteAuthId: '250',
  },
  {
    name: routerMap.bookInfoAdd.name,
    route: routerMap.bookInfoAdd.route,
    authId: 250,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/Add')),
  },
  {
    name: routerMap.bookInfoEdit.name,
    route: routerMap.bookInfoEdit.route,
    authId: 251,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/Edit')),
  },
  {
    name: routerMap.bookInfoView.name,
    route: routerMap.bookInfoView.route,
    authId: 1000,
    component: createSafeLazy(() => import('@/pages/bookInfoDetail/View')),
  },
  {
    name: routerMap.shopManagement.name,
    route: routerMap.shopManagement.route,
    authId: 43,
    component: createSafeLazy(
      () => import('@/pages/shopManagement/shopList/ShopList'),
    ),
  },
  {
    name: routerMap.userLogistics.name,
    route: routerMap.userLogistics.route,
    authId: 44,
    component: createSafeLazy(
      () => import('@/pages/userLogistics/userLogisticsList/UserLogisticsList'),
    ),
  },
  {
    name: routerMap.goodsInfo.name,
    route: routerMap.goodsInfo.route,
    authId: 28,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoList/GoodsInfo'),
    ),
    addRoute: routerMap.goodsInfoAdd.route,
    addRouteAuthId: '253',
    excludeTenantType: [UserType['客户']],
  },
  {
    name: routerMap.goodsInfoAdd.name,
    route: routerMap.goodsInfoAdd.route,
    authId: 253,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/goodsInfoDetail/Add'),
    ),
  },
  {
    name: routerMap.goodsInfoEdit.name,
    route: routerMap.goodsInfoEdit.route,
    authId: 254,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/goodsInfoDetail/Edit'),
    ),
  },
  {
    name: routerMap.goodsInfoView.name,
    route: routerMap.goodsInfoView.route,
    authId: 1001,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/goodsInfoDetail/View'),
    ),
  },
  {
    name: routerMap.distributionGoodsInfoAdd.name,
    route: routerMap.distributionGoodsInfoAdd.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/distributionDetail/Add'),
    ),
  },
  {
    name: routerMap.distributionGoodsInfoEdit.name,
    route: routerMap.distributionGoodsInfoEdit.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/distributionDetail/Edit'),
    ),
  },
  {
    name: routerMap.distributionGoodsInfoView.name,
    route: routerMap.distributionGoodsInfoView.route,
    authId: 1002,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDetail/distributionDetail/View'),
    ),
  },
  {
    name: routerMap.goodsInfoDraft.name,
    route: routerMap.goodsInfoDraft.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/goodsInfo/goodsInfoDraft/GoodsInfoDraft'),
    ),
  },
  {
    name: routerMap.goodsStoreInfoAdd.name,
    route: routerMap.goodsStoreInfoAdd.route,
    authId: 76,
    component: createSafeLazy(
      () => import('@/pages/goodsStoreInfoDetail/GoodsStoreInfoAdd'),
    ),
  },
  {
    name: routerMap.goodsStoreInfoEdit.name,
    route: routerMap.goodsStoreInfoEdit.route,
    authId: 77,
    component: createSafeLazy(
      () => import('@/pages/goodsStoreInfoDetail/GoodsStoreInfoEdit'),
    ),
  },
  {
    name: routerMap.goodsStoreInfoView.name,
    route: routerMap.goodsStoreInfoView.route,
    authId: 77,
    component: createSafeLazy(
      () => import('@/pages/goodsStoreInfoDetail/GoodsStoreInfoView'),
    ),
  },
  {
    name: routerMap.goodsStoreInfo.name,
    route: routerMap.goodsStoreInfo.route,
    authId: 30,
    component: createSafeLazy(
      () => import('@/pages/goodsStoreInfo/GoodsStoreInfo'),
    ),
    addRoute: routerMap.goodsStoreInfoAdd.route,
    addRouteAuthId: '76',
  },
  {
    name: routerMap.storeGoods.name,
    route: routerMap.storeGoods.route,
    authId: 31,
    component: createSafeLazy(() => import('@/pages/storeGoods/StoreGoods')),
  },
  {
    name: routerMap.financeIncome.name,
    route: routerMap.financeIncome.route,
    authId: 32,
    component: createSafeLazy(
      () => import('@/pages/financeProject/FinanceIncomeScreen'),
    ),
  },
  {
    name: routerMap.financeFee.name,
    route: routerMap.financeFee.route,
    authId: 33,
    component: createSafeLazy(
      () => import('@/pages/financeProject/FinanceFeeScreen'),
    ),
  },
  {
    name: routerMap.receivableSummary.name,
    route: routerMap.receivableSummary.route,
    authId: 613,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/ReceivableSummary'),
    ),
  },
  {
    name: routerMap.receivableDetail.name,
    route: routerMap.receivableDetail.route,
    authId: 821,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/ReceivableDetail'),
    ),
  },
  {
    name: routerMap.preReceivableDetail.name,
    route: routerMap.preReceivableDetail.route,
    authId: 822,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/PreReceivableDetail'),
    ),
  },
  {
    name: routerMap.payableSummary.name,
    route: routerMap.payableSummary.route,
    authId: 641,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/PayableSummary'),
    ),
  },
  {
    name: routerMap.payableDetail.name,
    route: routerMap.payableDetail.route,
    authId: 943,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/PayableDetail'),
    ),
  },
  {
    name: routerMap.prePayableDetail.name,
    route: routerMap.prePayableDetail.route,
    authId: 944,
    component: createSafeLazy(
      () => import('@/pages/receivableAndPayableSummary/PrePayableDetail'),
    ),
  },
  {
    name: routerMap.clientReconciliation.name,
    route: routerMap.clientReconciliation.route,
    authId: 612,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/receivableAndPayableSummary/clientReconciliation/ClientReconciliation'
        ),
    ),
  },
  {
    name: routerMap.promotionStrategy.name,
    route: routerMap.promotionStrategy.route,
    authId: 40,
    component: createSafeLazy(
      () => import('@/pages/promotionStrategy/PromotionStrategyScreen'),
    ),
    addRoute: routerMap.promotionStrategyAdd.route,
    addRouteAuthId: '152',
  },
  {
    name: routerMap.commodityPriceControlManagement.name,
    route: routerMap.commodityPriceControlManagement.route,
    authId: 600,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/commodityPriceControlManagement/CommodityPriceControlManagement'
        ),
    ),
  },
  {
    name: routerMap.productListingMgmt.name,
    route: routerMap.productListingMgmt.route,
    authId: 646,
    component: createSafeLazy(
      () => import('@/pages/productListingMgmt/ProductListingMgmt'),
    ),
  },
  {
    name: routerMap.financeSettle.name,
    route: routerMap.financeSettle.route,
    authId: 35,
    component: createSafeLazy(
      () => import('@/pages/financeSettle/FinanceSettleScreen'),
    ),
  },
  {
    name: routerMap.distributionGoodsMgmt.name,
    route: routerMap.distributionGoodsMgmt.route,
    authId: 29,
    component: createSafeLazy(
      () =>
        import('@/pages/goodsInfo/distributionGoodsMgmt/DistributionGoodsMgmt'),
    ),
  },
  {
    name: routerMap.financeAccountMgmt.name,
    route: routerMap.financeAccountMgmt.route,
    authId: 34,
    component: createSafeLazy(
      () => import('@/pages/financeAccountMgmt/FinanceAccountMgmtScreen'),
    ),
  },
  {
    name: routerMap.distributionPrice.name,
    route: routerMap.distributionPrice.route,
    authId: 39,
    component: createSafeLazy(
      () => import('@/pages/distributionPrice/DistributionPrice'),
    ),
  },
  {
    name: routerMap.systemConfiguration.name,
    route: routerMap.systemConfiguration.route,
    authId: 606,
    component: createSafeLazy(
      () => import('@/pages/systemConfiguration/SystemConfiguration'),
    ),
  },
  {
    name: routerMap.mallDeduction.name,
    route: routerMap.mallDeduction.route,
    component: createSafeLazy(
      () => import('@/pages/mallDeduction/MallDeduction'),
    ),
    authId: 265,
  },
  {
    name: routerMap.promotionStrategyAdd.name,
    route: routerMap.promotionStrategyAdd.route,
    authId: 152,
    component: createSafeLazy(
      () =>
        import('@/pages/promotionStrategyDetail/PromotionStrategyAddScreen'),
    ),
  },
  {
    name: routerMap.promotionStrategyEdit.name,
    route: routerMap.promotionStrategyEdit.route,
    authId: 153,
    component: createSafeLazy(
      () =>
        import('@/pages/promotionStrategyDetail/PromotionStrategyEditScreen'),
    ),
  },
  {
    name: routerMap.promotionStrategyCopy.name,
    route: routerMap.promotionStrategyCopy.route,
    authId: 152,
    component: createSafeLazy(
      () =>
        import('@/pages/promotionStrategyDetail/PromotionStrategyCopyScreen'),
    ),
  },
  {
    name: routerMap.originalOrderManagement.name,
    route: routerMap.originalOrderManagement.route,
    authId: 603,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/order/originalOrderManagement/originalOrderList/OriginalOrderList'
        ),
    ),
  },
  {
    name: routerMap.orderManagement.name,
    route: routerMap.orderManagement.route,
    authId: 604,
    component: createSafeLazy(
      () => import('@/pages/order/orderManagement/orderList/OrderList'),
    ),
    addRoute: routerMap.orderAdd.route,
    addRouteAuthId: '757',
  },
  {
    name: routerMap.inWarehouseManagement.name,
    route: routerMap.inWarehouseManagement.route,
    authId: 602,
    component: createSafeLazy(
      () =>
        import('@/pages/inWarehouseManagement/inWarehouseList/InWarehouseList'),
    ),
    addRoute: routerMap.inWarehouseAdd.route,
    addRouteAuthId: '1031',
  },
  {
    name: routerMap.inWarehouseAdd.name,
    route: routerMap.inWarehouseAdd.route,
    authId: 1031,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inWarehouseManagement/inWarehouseAddEdit/InWarehouseAdd'
        ),
    ),
  },
  {
    name: routerMap.inWarehouseEdit.name,
    route: routerMap.inWarehouseEdit.route,
    authId: 1032,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inWarehouseManagement/inWarehouseAddEdit/InWarehouseEdit'
        ),
    ),
  },
  {
    name: routerMap.inWarehouseDetail.name,
    route: routerMap.inWarehouseDetail.route,
    authId: 1033,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inWarehouseManagement/inWarehouseAddEdit/InWarehouseDetail'
        ),
    ),
  },
  {
    name: routerMap.outWarehouseManagement.name,
    route: routerMap.outWarehouseManagement.route,
    authId: 605,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/outWarehouseManagement/outWarehouseList/OutWarehouseList'
        ),
    ),
    addRoute: routerMap.outWarehouseAdd.route,
    addRouteAuthId: '1027',
  },
  {
    name: routerMap.outWarehouseAdd.name,
    route: routerMap.outWarehouseAdd.route,
    authId: 1027,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/outWarehouseManagement/outWarehouseAddEdit/OutWarehouseAdd'
        ),
    ),
  },
  {
    name: routerMap.outWarehouseEdit.name,
    route: routerMap.outWarehouseEdit.route,
    authId: 1028,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/outWarehouseManagement/outWarehouseAddEdit/OutWarehouseEdit'
        ),
    ),
  },
  {
    name: routerMap.outWarehouseDetail.name,
    route: routerMap.outWarehouseDetail.route,
    authId: 1029,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/outWarehouseManagement/outWarehouseAddEdit/OutWarehouseDetail'
        ),
    ),
  },
  {
    name: routerMap.procurementReturnMgmt.name,
    route: routerMap.procurementReturnMgmt.route,
    authId: 634,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/procurementReturnMgmt/procurementReturnList/ProcurementReturnList'
        ),
    ),
    addRoute: routerMap.procurementReturnAdd.route,
    addRouteAuthId: '916',
  },
  {
    name: routerMap.procurementReturnAdd.name,
    route: routerMap.procurementReturnAdd.route,
    authId: 916,
    component: createSafeLazy(
      () => import('@/pages/procurementReturnDetail/ProcurementReturnAdd'),
    ),
  },
  {
    name: routerMap.procurementReturnEdit.name,
    route: routerMap.procurementReturnEdit.route,
    authId: 918,
    component: createSafeLazy(
      () => import('@/pages/procurementReturnDetail/ProcurementReturnEdit'),
    ),
  },
  {
    name: routerMap.procurementReturnDetail.name,
    route: routerMap.procurementReturnDetail.route,
    authId: 1044,
    component: createSafeLazy(
      () => import('@/pages/procurementReturnDetail/ProcurementReturnDetail'),
    ),
  },
  {
    name: routerMap.combinationGoods.name,
    route: routerMap.combinationGoods.route,
    authId: 607,
    component: createSafeLazy(
      () => import('@/pages/combinationGoods/CombinationGoods'),
    ),
    addRoute: routerMap.combinationGoodsAdd.route,
    addRouteAuthId: '1004',
  },
  {
    name: routerMap.combinationGoodsAdd.name,
    route: routerMap.combinationGoodsAdd.route,
    authId: 1004,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/Add'),
    ),
  },
  {
    name: routerMap.combinationGoodsEdit.name,
    route: routerMap.combinationGoodsEdit.route,
    authId: 1005,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/Edit'),
    ),
  },
  {
    name: routerMap.combinationGoodsView.name,
    route: routerMap.combinationGoodsView.route,
    authId: 1003,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/View'),
    ),
  },
  {
    name: routerMap.distributionCombinationGoodsAdd.name,
    route: routerMap.distributionCombinationGoodsAdd.route,
    authId: 1004,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/DistributionAdd'),
    ),
  },
  {
    name: routerMap.distributionCombinationGoodsEdit.name,
    route: routerMap.distributionCombinationGoodsEdit.route,
    authId: 1005,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/DistributionEdit'),
    ),
  },
  {
    name: routerMap.distributionCombinationGoodsView.name,
    route: routerMap.distributionCombinationGoodsView.route,
    authId: 1003,
    component: createSafeLazy(
      () => import('@/pages/combinationGoodsDetail/DistributionView'),
    ),
  },
  {
    name: routerMap.qimenLog.name,
    route: routerMap.qimenLog.route,
    authId: 624,
    component: createSafeLazy(
      () => import('@/pages/qimenLogScreen/QimenLogScreen'),
    ),
  },
  {
    name: routerMap.orderAdd.name,
    route: routerMap.orderAdd.route,
    authId: 1010,
    component: createSafeLazy(() => import('@/pages/orderAdd/OrderAdd')),
  },
  {
    name: routerMap.advancePaymentBill.name,
    route: routerMap.advancePaymentBill.route,
    authId: 610,
    component: createSafeLazy(
      () => import('@/pages/advancePaymentBill/AdvancePaymentBillScreen'),
    ),
    addRoute: routerMap.advancePaymentBillAdd.route,
    addRouteAuthId: '1038',
  },
  {
    name: routerMap.advancePaymentBillAdd.name,
    route: routerMap.advancePaymentBillAdd.route,
    authId: 1038,
    component: createSafeLazy(
      () => import('@/pages/advancePaymentBillAdd/AdvancePaymentBillAdd'),
    ),
  },
  {
    name: routerMap.advancePaymentBillEdit.name,
    route: routerMap.advancePaymentBillEdit.route,
    authId: 1039,
    component: createSafeLazy(
      () => import('@/pages/advancePaymentBillEdit/AdvancePaymentBillEdit'),
    ),
  },
  {
    name: routerMap.advancePaymentBillDetail.name,
    route: routerMap.advancePaymentBillDetail.route,
    authId: 1040,
    component: createSafeLazy(
      () => import('@/pages/advancePaymentBillDetail/AdvancePaymentBillDetail'),
    ),
  },
  {
    name: routerMap.advanceReceivedBill.name,
    route: routerMap.advanceReceivedBill.route,
    authId: 609,
    component: createSafeLazy(
      () => import('@/pages/advanceReceivedBill/AdvanceReceivedBillScreen'),
    ),
    addRoute: routerMap.advanceReceivedBillAdd.route,
    addRouteAuthId: '1035',
  },
  {
    name: routerMap.advanceReceivedBillAdd.name,
    route: routerMap.advanceReceivedBillAdd.route,
    authId: 1035,
    component: createSafeLazy(
      () => import('@/pages/advanceReceivedBillAdd/AdvanceReceivedBillAdd'),
    ),
  },
  {
    name: routerMap.advanceReceivedBillEdit.name,
    route: routerMap.advanceReceivedBillEdit.route,
    authId: 1036,
    component: createSafeLazy(
      () => import('@/pages/advanceReceivedBillEdit/AdvanceReceivedBillEdit'),
    ),
  },
  {
    name: routerMap.advanceReceivedBillDetail.name,
    route: routerMap.advanceReceivedBillDetail.route,
    authId: 1037,
    component: createSafeLazy(
      () =>
        import('@/pages/advanceReceivedBillDetail/AdvanceReceivedBillDetail'),
    ),
  },
  {
    name: routerMap.receivedBill.name,
    route: routerMap.receivedBill.route,
    authId: 608,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillList/ReceivedBillList'),
    ),
    addRoute: routerMap.receivedBillAdd.route,
    addRouteAuthId: '1012',
  },
  {
    name: routerMap.receivedBillAdd.name,
    route: routerMap.receivedBillAdd.route,
    authId: 1012,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/ReceivedAdd'),
    ),
  },
  {
    name: routerMap.receivedBillEdit.name,
    route: routerMap.receivedBillEdit.route,
    authId: 1013,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/ReceivedEdit'),
    ),
  },
  {
    name: routerMap.receivedBillView.name,
    route: routerMap.receivedBillView.route,
    authId: 1034,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/ReceivedView'),
    ),
  },
  {
    name: routerMap.receivedBillSettle.name,
    route: routerMap.receivedBillSettle.route,
    authId: 1084,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/ReceivedSettle'),
    ),
  },
  {
    name: routerMap.payBillAdd.name,
    route: routerMap.payBillAdd.route,
    authId: 1045,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/PayAdd'),
    ),
  },
  {
    name: routerMap.payBillEdit.name,
    route: routerMap.payBillEdit.route,
    authId: 1046,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/PayEdit'),
    ),
  },
  {
    name: routerMap.payBillView.name,
    route: routerMap.payBillView.route,
    authId: 1047,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/PayView'),
    ),
  },
  {
    name: routerMap.payBillSettle.name,
    route: routerMap.payBillSettle.route,
    authId: 1085,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillDetail/PaySettle'),
    ),
  },
  {
    name: routerMap.payBillList.name,
    route: routerMap.payBillList.route,
    authId: 637,
    component: createSafeLazy(
      () => import('@/pages/receivedAndPayBillList/PayBillList'),
    ),
    addRoute: routerMap.payBillAdd.route,
    addRouteAuthId: '1045',
  },
  {
    name: routerMap.expenseSheetAdd.name,
    route: routerMap.expenseSheetAdd.route,
    authId: 1051,
    component: createSafeLazy(() => import('@/pages/expenseSheetDetail/Add')),
  },
  {
    name: routerMap.expenseSheetEdit.name,
    route: routerMap.expenseSheetEdit.route,
    authId: 1052,
    component: createSafeLazy(() => import('@/pages/expenseSheetDetail/Edit')),
  },
  {
    name: routerMap.expenseSheetView.name,
    route: routerMap.expenseSheetView.route,
    authId: 1053,
    component: createSafeLazy(() => import('@/pages/expenseSheetDetail/View')),
  },
  {
    name: routerMap.expenseSheetList.name,
    route: routerMap.expenseSheetList.route,
    authId: 639,
    component: createSafeLazy(
      () => import('@/pages/expenseSheet/ExpanseSheetList'),
    ),
    addRoute: routerMap.expenseSheetAdd.route,
    addRouteAuthId: '1051',
  },
  {
    name: routerMap.otherIncomeSheetAdd.name,
    route: routerMap.otherIncomeSheetAdd.route,
    authId: 1048,
    component: createSafeLazy(() => import('@/pages/otherIncomeDetail/Add')),
  },
  {
    name: routerMap.otherIncomeSheetEdit.name,
    route: routerMap.otherIncomeSheetEdit.route,
    authId: 1049,
    component: createSafeLazy(() => import('@/pages/otherIncomeDetail/Edit')),
  },
  {
    name: routerMap.otherIncomeSheetView.name,
    route: routerMap.otherIncomeSheetView.route,
    authId: 1050,
    component: createSafeLazy(() => import('@/pages/otherIncomeDetail/View')),
  },
  {
    name: routerMap.otherIncomeSheetList.name,
    route: routerMap.otherIncomeSheetList.route,
    authId: 638,
    component: createSafeLazy(
      () => import('@/pages/otherIncomeSheet/OtherIncomeSheet'),
    ),
    addRoute: routerMap.otherIncomeSheetAdd.route,
    addRouteAuthId: '1048',
  },
  {
    name: routerMap.distributeJudgeStrategy.name,
    route: routerMap.distributeJudgeStrategy.route,
    authId: 616,
    component: createSafeLazy(
      () =>
        import('@/pages/distributeJudgeStrategy/DistributeJudgeStrategyScreen'),
    ),
    addRoute: routerMap.distributeJudgeStrategyAdd.route,
    addRouteAuthId: '1024',
  },
  {
    name: routerMap.distributeJudgeStrategyAdd.name,
    route: routerMap.distributeJudgeStrategyAdd.route,
    authId: 1024,
    component: createSafeLazy(
      () =>
        import('@/pages/distributeJudgeStrategyAdd/DistributeJudgeStrategyAdd'),
    ),
  },
  {
    name: routerMap.distributeJudgeStrategyEdit.name,
    route: routerMap.distributeJudgeStrategyEdit.route,
    authId: 1025,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/distributeJudgeStrategyEdit/DistributeJudgeStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.orderStrategy.name,
    route: routerMap.orderStrategy.route,
    authId: 617,
    component: createSafeLazy(
      () => import('@/pages/orderStrategy/OrderStrategyScreen'),
    ),
  },
  {
    name: routerMap.orderIntelligentAuditStrategyAdd.name,
    route: routerMap.orderIntelligentAuditStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderIntelligentAuditStrategyAdd/OrderIntelligentAuditStrategyAdd'
        ),
    ),
  },
  {
    name: routerMap.orderIntelligentAuditStrategyEdit.name,
    route: routerMap.orderIntelligentAuditStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderIntelligentAuditStrategyEdit/OrderIntelligentAuditStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.orderPretreatmentStrategyAdd.name,
    route: routerMap.orderPretreatmentStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderPretreatmentStrategyAdd/OrderPretreatmentStrategyAdd'
        ),
    ),
  },
  {
    name: routerMap.orderPretreatmentStrategyEdit.name,
    route: routerMap.orderPretreatmentStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderPretreatmentStrategyEdit/OrderPretreatmentStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.orderFreeGiftStrategyAdd.name,
    route: routerMap.orderFreeGiftStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/orderFreeGiftStrategyAdd/OrderFreeGiftStrategyAdd'),
    ),
  },
  {
    name: routerMap.orderFreeGiftStrategyEdit.name,
    route: routerMap.orderFreeGiftStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import('@/pages/orderFreeGiftStrategyEdit/OrderFreeGiftStrategyEdit'),
    ),
  },
  {
    name: routerMap.orderSplitStrategyAdd.name,
    route: routerMap.orderSplitStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/orderSplitStrategyAdd/OrderSplitStrategyAdd'),
    ),
  },
  {
    name: routerMap.orderSplitStrategyEdit.name,
    route: routerMap.orderSplitStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/orderSplitStrategyEdit/OrderSplitStrategyEdit'),
    ),
  },
  {
    name: routerMap.orderIntelligentExpressStrategyAdd.name,
    route: routerMap.orderIntelligentExpressStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderIntelligentExpressStrategyAdd/OrderIntelligentExpressStrategyAdd'
        ),
    ),
  },
  {
    name: routerMap.orderIntelligentExpressStrategyEdit.name,
    route: routerMap.orderIntelligentExpressStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderIntelligentExpressStrategyEdit/OrderIntelligentExpressStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.orderSmartSplitWarehouseStrategyAdd.name,
    route: routerMap.orderSmartSplitWarehouseStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderSmartSplitWarehouseStrategyAdd/OrderSmartSplitWarehouseStrategyAdd'
        ),
    ),
  },
  {
    name: routerMap.orderSmartSplitWarehouseStrategyEdit.name,
    route: routerMap.orderSmartSplitWarehouseStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderSmartSplitWarehouseStrategyEdit/OrderSmartSplitWarehouseStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.orderSmartSplitWarehouseStockStrategyAdd.name,
    route: routerMap.orderSmartSplitWarehouseStockStrategyAdd.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderSmartSplitWarehouseStrategyAdd/OrderSmartSplitWarehouseStockStrategyAdd'
        ),
    ),
  },
  {
    name: routerMap.orderSmartSplitWarehouseStockStrategyEdit.name,
    route: routerMap.orderSmartSplitWarehouseStockStrategyEdit.route,
    authId: -1,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/orderSmartSplitWarehouseStrategyEdit/OrderSmartSplitWarehouseStockStrategyEdit'
        ),
    ),
  },
  {
    name: routerMap.contactSetting.name,
    route: routerMap.contactSetting.route,
    authId: 715,
    component: createSafeLazy(
      () => import('@/pages/contactSetting/ContactSetting'),
    ),
  },
  {
    name: routerMap.fareCost.name,
    route: routerMap.fareCost.route,
    authId: 614,
    component: createSafeLazy(() => import('@/pages/fareCost/FareCost')),
  },
  {
    name: routerMap.fareCostAdd.name,
    route: routerMap.fareCostAdd.route,
    authId: 1006,
    component: createSafeLazy(() => import('@/pages/fareCost/FareCostAdd')),
  },
  {
    name: routerMap.fareCostEdit.name,
    route: routerMap.fareCostEdit.route,
    authId: 1007,
    component: createSafeLazy(() => import('@/pages/fareCost/FareCostEdit')),
  },
  {
    name: routerMap.supplierDistributionMallDetail.name,
    route: routerMap.supplierDistributionMallDetail.route,
    authId: 601,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/supplierDistributionMallDetail/SupplierDistributionMallDetailScreen'
        ),
    ),
  },
  {
    name: routerMap.inventoryQuery.name,
    route: routerMap.inventoryQuery.route,
    authId: 627,
    component: createSafeLazy(
      () => import('@/pages/inventoryQuery/InventoryQuery'),
    ),
  },
  {
    name: routerMap.inventoryWarehouseQueryByActual.name,
    route: routerMap.inventoryWarehouseQueryByActual.route,
    authId: 1015,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryWarehouseQueryByActual/InventoryWarehouseQueryByActual'
        ),
    ),
  },
  {
    name: routerMap.inventoryWarehouseQueryByCanBeShipped.name,
    route: routerMap.inventoryWarehouseQueryByCanBeShipped.route,
    authId: 1017,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryWarehouseQueryByCanBeShipped/InventoryWarehouseQueryByCanBeShipped'
        ),
    ),
  },
  {
    name: routerMap.inventoryWarehouseQueryByMarketable.name,
    route: routerMap.inventoryWarehouseQueryByMarketable.route,
    authId: 1016,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryWarehouseQueryByMarketable/InventoryWarehouseQueryByMarketable'
        ),
    ),
  },
  {
    name: routerMap.inventoryWarehouseQuery.name,
    route: routerMap.inventoryWarehouseQuery.route,
    authId: 628,
    component: createSafeLazy(
      () => import('@/pages/inventoryWarehouseQuery/InventoryWarehouseQuery'),
    ),
  },
  {
    name: routerMap.inventoryCheck.name,
    route: routerMap.inventoryCheck.route,
    authId: 629,
    component: createSafeLazy(
      () => import('@/pages/inventoryCheck/InventoryCheck'),
    ),
    addRoute: routerMap.inventoryCheckAdd.route,
    addRouteAuthId: '896',
  },
  {
    name: routerMap.inventoryCheckDetail.name,
    route: routerMap.inventoryCheckDetail.route,
    authId: 1069,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryCheck/inventoryCheckEdit/InventoryCheckDetail'
        ),
    ),
  },
  {
    name: routerMap.inventoryCheckAdd.name,
    route: routerMap.inventoryCheckAdd.route,
    authId: 1062,
    component: createSafeLazy(
      () =>
        import('@/pages/inventoryCheck/inventoryCheckEdit/InventoryCheckAdd'),
    ),
  },
  {
    name: routerMap.inventoryCheckEdit.name,
    route: routerMap.inventoryCheckEdit.route,
    authId: 1063,
    component: createSafeLazy(
      () =>
        import('@/pages/inventoryCheck/inventoryCheckEdit/InventoryCheckEdit'),
    ),
  },
  {
    name: routerMap.inventoryReportLoss.name,
    route: routerMap.inventoryReportLoss.route,
    authId: 630,
    component: createSafeLazy(
      () => import('@/pages/inventoryReportLoss/InventoryReportLoss'),
    ),
    addRoute: routerMap.inventoryReportLossAdd.route,
    addRouteAuthId: '900',
  },
  {
    name: routerMap.inventoryReportLossAdd.name,
    route: routerMap.inventoryReportLossAdd.route,
    authId: 1064,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportLoss/inventoryCheckEdit/InventoryReportLossAdd'
        ),
    ),
  },
  {
    name: routerMap.inventoryReportLossEdit.name,
    route: routerMap.inventoryReportLossEdit.route,
    authId: 1065,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportLoss/inventoryCheckEdit/InventoryReportLossEdit'
        ),
    ),
  },
  {
    name: routerMap.inventoryReportLossDetail.name,
    route: routerMap.inventoryReportLossDetail.route,
    authId: 1070,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportLoss/inventoryCheckEdit/InventoryReportLossDetail'
        ),
    ),
  },
  {
    name: routerMap.inventoryReportOverFlow.name,
    route: routerMap.inventoryReportOverFlow.route,
    authId: 631,
    component: createSafeLazy(
      () => import('@/pages/inventoryReportOverflow/InventoryReportOverflow'),
    ),
    addRoute: routerMap.inventoryReportOverFlowAdd.route,
    addRouteAuthId: '904',
  },
  {
    name: routerMap.inventoryReportOverFlowAdd.name,
    route: routerMap.inventoryReportOverFlowAdd.route,
    authId: 1066,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportOverflow/inventoryCheckEdit/InventoryReportOverflowAdd'
        ),
    ),
  },
  {
    name: routerMap.inventoryReportOverFlowEdit.name,
    route: routerMap.inventoryReportOverFlowEdit.route,
    authId: 1067,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportOverflow/inventoryCheckEdit/InventoryReportOverflowEdit'
        ),
    ),
  },
  {
    name: routerMap.inventoryReportOverFlowDetail.name,
    route: routerMap.inventoryReportOverFlowDetail.route,
    authId: 1071,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryReportOverflow/inventoryCheckEdit/InventoryReportOverflowDetail'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotOut.name,
    route: routerMap.inventoryAllotOut.route,
    authId: 6012,
    component: createSafeLazy(
      () => import('@/pages/inventoryAllotOut/InventoryAllotOutInfo'),
    ),
    addRoute: routerMap.inventoryAllotOutAdd.route,
    addRouteAuthId: '2158',
  },
  {
    name: routerMap.inventoryAllotOutAdd.name,
    route: routerMap.inventoryAllotOutAdd.route,
    authId: 2158,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotOut/inventoryAllotOutEdit/InventoryAllotOutAdd'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotOutEdit.name,
    route: routerMap.inventoryAllotOutEdit.route,
    authId: 2160,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotOut/inventoryAllotOutEdit/InventoryAllotOutEdit'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotOutDetail.name,
    route: routerMap.inventoryAllotOutDetail.route,
    authId: 2157,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotOut/inventoryAllotOutEdit/InventoryAllotOutDetail'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotIn.name,
    route: routerMap.inventoryAllotIn.route,
    authId: 6011,
    component: createSafeLazy(
      () => import('@/pages/inventoryAllotIn/InventoryAllotIn'),
    ),
    addRoute: routerMap.inventoryAllotInAdd.route,
    addRouteAuthId: '2151',
  },
  {
    name: routerMap.inventoryAllotInAdd.name,
    route: routerMap.inventoryAllotInAdd.route,
    authId: 2151,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotIn/inventoryAllotInEdit/InventoryAllotInAdd'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotInEdit.name,
    route: routerMap.inventoryAllotInEdit.route,
    authId: 2153,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotIn/inventoryAllotInEdit/InventoryAllotInEdit'
        ),
    ),
  },
  {
    name: routerMap.inventoryAllotInDetail.name,
    route: routerMap.inventoryAllotInDetail.route,
    authId: 2150,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryAllotIn/inventoryAllotInEdit/InventoryAllotInDetail'
        ),
    ),
  },
  {
    name: routerMap.inventoryGoodsPriceAdjustment.name,
    route: routerMap.inventoryGoodsPriceAdjustment.route,
    authId: 6020,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryGoodsPriceAdjustment/inventoryGoodsPriceAdjustList/InventoryGoodsPriceAdjustList'
        ),
    ),
    addRoute: routerMap.inventoryGoodsPriceAdjustmentAdd.route,
    addRouteAuthId: '2256',
  },
  {
    name: routerMap.inventoryGoodsPriceAdjustmentAdd.name,
    route: routerMap.inventoryGoodsPriceAdjustmentAdd.route,
    authId: 2256,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryGoodsPriceAdjustment/inventoryGoodsPriceAdjustAddEdit/InventoryGoodsPriceAdjustAdd'
        ),
    ),
  },
  {
    name: routerMap.inventoryGoodsPriceAdjustmentEdit.name,
    route: routerMap.inventoryGoodsPriceAdjustmentEdit.route,
    authId: 2257,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryGoodsPriceAdjustment/inventoryGoodsPriceAdjustAddEdit/InventoryGoodsPriceAdjustEdit'
        ),
    ),
  },
  {
    name: routerMap.inventoryGoodsPriceAdjustmentDetail.name,
    route: routerMap.inventoryGoodsPriceAdjustmentDetail.route,
    authId: 2260,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/inventoryGoodsPriceAdjustment/inventoryGoodsPriceAdjustAddEdit/InventoryGoodsPriceAdjustDetail'
        ),
    ),
  },
  {
    name: routerMap.otherInWarehouse.name,
    route: routerMap.otherInWarehouse.route,
    authId: 6030,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherInWarehouse/otherInWarehouseList/OtherInWarehouseList'
        ),
    ),
    addRoute: routerMap.otherInWarehouseAdd.route,
    addRouteAuthId: '2339',
  },
  {
    name: routerMap.otherInWarehouseAdd.name,
    route: routerMap.otherInWarehouseAdd.route,
    authId: 2339,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherInWarehouse/otherInWarehouseAddEdit/OtherInWarehouseAdd'
        ),
    ),
  },
  {
    name: routerMap.otherInWarehouseEdit.name,
    route: routerMap.otherInWarehouseEdit.route,
    authId: 2340,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherInWarehouse/otherInWarehouseAddEdit/OtherInWarehouseEdit'
        ),
    ),
  },
  {
    name: routerMap.otherInWarehouseDetail.name,
    route: routerMap.otherInWarehouseDetail.route,
    authId: 2343,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherInWarehouse/otherInWarehouseAddEdit/OtherInWarehouseDetail'
        ),
    ),
  },

  {
    name: routerMap.otherOutWarehouse.name,
    route: routerMap.otherOutWarehouse.route,
    authId: 6029,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherOutWarehouse/otherOutWarehouseList/OtherOutWarehouseList'
        ),
    ),
    addRoute: routerMap.otherOutWarehouseAdd.route,
    addRouteAuthId: '2332',
  },
  {
    name: routerMap.otherOutWarehouseAdd.name,
    route: routerMap.otherOutWarehouseAdd.route,
    authId: 2332,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherOutWarehouse/otherOutWarehouseAddEdit/OtherOutWarehouseAdd'
        ),
    ),
  },
  {
    name: routerMap.otherOutWarehouseEdit.name,
    route: routerMap.otherOutWarehouseEdit.route,
    authId: 2333,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherOutWarehouse/otherOutWarehouseAddEdit/OtherOutWarehouseEdit'
        ),
    ),
  },
  {
    name: routerMap.otherOutWarehouseDetail.name,
    route: routerMap.otherOutWarehouseDetail.route,
    authId: 2336,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/otherOutWarehouse/otherOutWarehouseAddEdit/OtherOutWarehouseDetail'
        ),
    ),
  },

  {
    name: routerMap.fareTemplate.name,
    route: routerMap.fareTemplate.route,
    authId: 615,
    component: createSafeLazy(
      () => import('@/pages/fareTemplate/FareTemplate'),
    ),
  },
  {
    name: routerMap.fareTemplateAdd.name,
    route: routerMap.fareTemplateAdd.route,
    authId: 1008,
    component: createSafeLazy(
      () => import('@/pages/fareTemplate/FareTemplateAdd'),
    ),
  },
  {
    name: routerMap.fareTemplateEdit.name,
    route: routerMap.fareTemplateEdit.route,
    authId: 1009,
    component: createSafeLazy(
      () => import('@/pages/fareTemplate/FareTemplateEdit'),
    ),
  },
  {
    name: routerMap.overdueReceivables.name,
    route: routerMap.overdueReceivables.route,
    authId: 611,
    component: createSafeLazy(
      () => import('@/pages/overdueReceivables/OverdueReceivables'),
    ),
  },
  {
    name: routerMap.cloudWarehouseConsole.name,
    route: routerMap.cloudWarehouseConsole.route,
    authId: 618,
    component: createSafeLazy(
      () => import('@/pages/cloudWarehouseConsole/CloudWarehouseConsole'),
    ),
  },
  {
    name: routerMap.initialInventory.name,
    route: routerMap.initialInventory.route,
    authId: 649,
    component: createSafeLazy(
      () => import('@/pages/initialInventory/InitialInventoryScreen'),
    ),
  },
  {
    name: routerMap.initialReceivablePayable.name,
    route: routerMap.initialReceivablePayable.route,
    authId: 650,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/initialReceivablePayable/InitialReceivablePayableScreen'
        ),
    ),
  },
  {
    name: routerMap.initialAccountBalance.name,
    route: routerMap.initialAccountBalance.route,
    authId: 651,
    component: createSafeLazy(
      () => import('@/pages/initialAccountBalance/InitialAccountBalanceScreen'),
    ),
  },
  {
    name: routerMap.afterSaleOrderList.name,
    route: routerMap.afterSaleOrderList.route,
    authId: 660,
    addRoute: routerMap.afterSaleOrderAdd.route,
    addRouteAuthId: '1057',
    component: createSafeLazy(
      () => import('@/pages/afterSaleOrderManagement/afterSaleOrderList'),
    ),
  },
  {
    name: routerMap.afterSaleOrderAdd.name,
    route: routerMap.afterSaleOrderAdd.route,
    authId: 1057,
    component: createSafeLazy(
      () =>
        import('@/pages/afterSaleOrderManagement/afterSaleBillAddEdit/index'),
    ),
  },
  {
    name: routerMap.financeAccountDetail.name,
    route: routerMap.financeAccountDetail.route,
    authId: 1059,
    component: createSafeLazy(
      () => import('@/pages/financeAccountDetail/FinanceAccountDetail'),
    ),
  },
  {
    name: routerMap.providerReconciliation.name,
    route: routerMap.providerReconciliation.route,
    authId: 640,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/receivableAndPayableSummary/providerReconciliation/ProviderReconciliation'
        ),
    ),
  },
  {
    name: routerMap.saleGrossProfitStatistics.name,
    route: routerMap.saleGrossProfitStatistics.route,
    authId: 643,
    component: createSafeLazy(
      () => import('@/pages/saleStatistics/SaleGrossProfitStatistics'),
    ),
  },
  {
    name: routerMap.saleDetailStatistics.name,
    route: routerMap.saleDetailStatistics.route,
    authId: 644,
    component: createSafeLazy(
      () => import('@/pages/saleStatistics/SaleDetailStatistics'),
    ),
  },
  {
    name: routerMap.purchaseDetailStatistics.name,
    route: routerMap.purchaseDetailStatistics.route,
    authId: 635,
    component: createSafeLazy(
      () => import('@/pages/purchaseStatistics/PurchaseDetailStatistics'),
    ),
  },
  {
    name: routerMap.purchaseCollectStatistics.name,
    route: routerMap.purchaseCollectStatistics.route,
    authId: 636,
    component: createSafeLazy(
      () => import('@/pages/purchaseStatistics/PurchaseCollectStatistics'),
    ),
  },
  {
    name: routerMap.enterpriseInfo.name,
    route: routerMap.enterpriseInfo.route,
    component: createSafeLazy(
      () => import('@/pages/enterpriseInfo/EnterpriseInfo'),
    ),
    authId: -1,
  },
  {
    name: routerMap.enterpriseRealNameAuth.name,
    route: routerMap.enterpriseRealNameAuth.route,
    component: createSafeLazy(
      () => import('@/pages/enterpriseInfo/EnterpriseRealNameAuth'),
    ),
    authId: -1,
  },
  {
    name: routerMap.platformSupplyAuth.name,
    route: routerMap.platformSupplyAuth.route,
    component: createSafeLazy(
      () => import('@/pages/enterpriseInfo/PlatformSupplyAuth'),
    ),
    authId: -1,
  },
  {
    name: routerMap.systemLog.name,
    route: routerMap.systemLog.route,
    authId: 667,
    component: createSafeLazy(
      () => import('@/pages/systemLog/SystemLogScreen'),
    ),
  },
  {
    name: routerMap.externalSystemConnection.name,
    route: routerMap.externalSystemConnection.route,
    authId: 6028,
    component: createSafeLazy(
      () => import('@/pages/externalSystemConnection/ExternalSystemConnection'),
    ),
  },
  {
    name: routerMap.printTemplateManagement.name,
    route: routerMap.printTemplateManagement.route,
    authId: 663,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/printTemplateManagement/printTemplateList/PrintTemplateList'
        ),
    ),
  },
  {
    name: routerMap.logisticsTemplateAdd.name,
    route: routerMap.logisticsTemplateAdd.route,
    authId: 1068,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/printTemplateManagement/printTemplateEditor/logisticsTemplate/LogisticsTemplateAdd'
        ),
    ),
  },
  {
    name: routerMap.logisticsTemplateEdit.name,
    route: routerMap.logisticsTemplateEdit.route,
    authId: 1023,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/printTemplateManagement/printTemplateEditor/logisticsTemplate/LogisticsTemplateEdit'
        ),
    ),
  },
  {
    name: routerMap.customTemplateAdd.name,
    route: routerMap.customTemplateAdd.route,
    authId: 1068,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/printTemplateManagement/printTemplateEditor/customTemplate/CustomTemplateAdd'
        ),
    ),
  },
  {
    name: routerMap.customTemplateEdit.name,
    route: routerMap.customTemplateEdit.route,
    authId: 1023,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/printTemplateManagement/printTemplateEditor/customTemplate/CustomTemplateEdit'
        ),
    ),
  },
  {
    name: routerMap.availableDistributeCreditList.name,
    route: routerMap.availableDistributeCreditList.route,
    authId: 666,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/availableDistributeCreditList/AvailableDistributeCreditList'
        ),
    ),
  },
  {
    name: routerMap.lineOfCreditChangeRecords.name,
    route: routerMap.lineOfCreditChangeRecords.route,
    authId: 2046,
    component: createSafeLazy(
      () =>
        import('@/pages/lineOfCreditChangeRecords/LineOfCreditChangeRecords'),
    ),
  },
  {
    name: routerMap.storeSettings.name,
    route: routerMap.storeSettings.route,
    authId: 645,
    component: createSafeLazy(
      () => import('@/pages/storeSettings/StoreSettings'),
    ),
  },
  {
    name: routerMap.storeSettingsDetail.name,
    route: routerMap.storeSettingsDetail.route,
    authId: 950,
    component: createSafeLazy(
      () => import('@/pages/storeSettingsDetail/StoreSettingsDetail'),
    ),
  },
  {
    name: routerMap.salesReturnedList.name,
    route: routerMap.salesReturnedList.route,
    authId: 626,
    component: createSafeLazy(
      () => import('@/pages/salesReturnedManagement/salesReturnedList'),
    ),
    addRoute: routerMap.salesReturnedAdd.route,
    addRouteAuthId: '1030',
  },
  {
    name: routerMap.salesReturnedDetail.name,
    route: routerMap.salesReturnedDetail.route,
    authId: 1055,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesReturnedManagement/salesReturnedAddEdit/SalesReturnedDetail'
        ),
    ),
  },
  {
    name: routerMap.salesReturnedAdd.name,
    route: routerMap.salesReturnedAdd.route,
    authId: 1030,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesReturnedManagement/salesReturnedAddEdit/SalesReturnedAdd'
        ),
    ),
  },
  {
    name: routerMap.salesReturnedEdit.name,
    route: routerMap.salesReturnedEdit.route,
    authId: 1054,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesReturnedManagement/salesReturnedAddEdit/SalesReturnedEdit'
        ),
    ),
  },
  {
    name: routerMap.inventorySyncRules.name,
    route: routerMap.inventorySyncRules.route,
    authId: 658,
    component: createSafeLazy(
      () => import('@/pages/InventorySyncManagement/InventorySyncRules'),
    ),
  },
  {
    name: routerMap.inventorySync.name,
    route: routerMap.inventorySync.route,
    authId: 657,
    component: createSafeLazy(
      () => import('@/pages/InventorySyncManagement/InventorySyncList'),
    ),
  },
  {
    name: routerMap.inventorySyncLog.name,
    route: routerMap.inventorySyncLog.route,
    authId: 659,
    component: createSafeLazy(
      () => import('@/pages/InventorySyncManagement/InventorySyncLog'),
    ),
  },
  {
    name: routerMap.printShipment.name,
    route: routerMap.printShipment.route,
    authId: 662,
    component: createSafeLazy(
      () => import('@/pages/printShipment/printShipmentList/PrintShipmentList'),
    ),
  },
  {
    name: routerMap.mallPromotionChannels.name,
    route: routerMap.mallPromotionChannels.route,
    authId: 653,
    component: createSafeLazy(
      () => import('@/pages/mallPromotionChannels/MallPromotionChannelsScreen'),
    ),
  },
  {
    name: routerMap.mallPromotionChannelsDetail.name,
    route: routerMap.mallPromotionChannelsDetail.route,
    authId: 980,
    component: createSafeLazy(
      () => import('@/pages/mallPromotionChannels/MallPromotionChannelsDetail'),
    ),
  },
  {
    name: routerMap.purchaseOrder.name,
    route: routerMap.purchaseOrder.route,
    authId: 6007,
    component: createSafeLazy(
      () => import('@/pages/purchaseOrder/purchaseOrderList/PurchaseOrderList'),
    ),
    addRoute: routerMap.purchaseOrderAdd.route,
    addRouteAuthId: '1072',
  },
  {
    name: routerMap.purchaseOrderAdd.name,
    route: routerMap.purchaseOrderAdd.route,
    authId: 2141,
    component: createSafeLazy(
      () =>
        import('@/pages/purchaseOrder/purchaseOrderAddEdit/PurchaseOrderAdd'),
    ),
  },
  {
    name: routerMap.purchaseOrderEdit.name,
    route: routerMap.purchaseOrderEdit.route,
    authId: 2143,
    component: createSafeLazy(
      () =>
        import('@/pages/purchaseOrder/purchaseOrderAddEdit/PurchaseOrderEdit'),
    ),
  },
  {
    name: routerMap.purchaseOrderDetail.name,
    route: routerMap.purchaseOrderDetail.route,
    authId: 2168,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/purchaseOrder/purchaseOrderAddEdit/PurchaseOrderDetail'
        ),
    ),
  },
  {
    name: routerMap.afterSaleAuto.name,
    route: routerMap.afterSaleAuto.route,
    authId: 6005,
    component: createSafeLazy(() => import('@/pages/afterSaleAuto/index')),
  },
  {
    name: routerMap.afterSaleAutoStrategyAdd.name,
    route: routerMap.afterSaleAutoStrategyAdd.route,
    authId: 2129,
    component: createSafeLazy(
      () => import('@/pages/afterSaleAuto/strategyAddEdit/index'),
    ),
  },
  {
    name: routerMap.afterSaleAutoStrategyEdit.name,
    route: routerMap.afterSaleAutoStrategyEdit.route,
    authId: 2130,
    component: createSafeLazy(
      () => import('@/pages/afterSaleAuto/strategyAddEdit/index'),
    ),
  },
  {
    name: routerMap.weigh.name,
    route: routerMap.weigh.route,
    authId: 6003,
    component: createSafeLazy(() => import('@/pages/weigh/Weigh')),
  },
  {
    name: routerMap.logisticsReconciliation.name,
    route: routerMap.logisticsReconciliation.route,
    authId: 6006,
    component: createSafeLazy(
      () => import('@/pages/logisticsReconciliation/LogisticsReconciliation'),
    ),
  },
  {
    name: routerMap.materialPackAdmin.name,
    route: routerMap.materialPackAdmin.route,
    authId: 6000,
    component: createSafeLazy(
      () => import('@/pages/materialPackAdmin/MaterialPackAdminScreen'),
    ),
  },
  {
    name: routerMap.profitList.name,
    route: routerMap.profitList.route,
    authId: 6001,
    component: createSafeLazy(() => import('@/pages/profitList/ProfitList')),
  },
  {
    name: routerMap.inspectGoods.name,
    route: routerMap.inspectGoods.route,
    authId: 6002,
    component: createSafeLazy(
      () => import('@/pages/inspectGoods/InspectGoods'),
    ),
  },
  {
    name: routerMap.scanShipment.name,
    route: routerMap.scanShipment.route,
    authId: 6004,
    component: createSafeLazy(
      () => import('@/pages/scanShipment/ScanShipment'),
    ),
  },
  {
    name: routerMap.profitDetailLedger.name,
    route: routerMap.profitDetailLedger.route,
    authId: -1,
    component: createSafeLazy(() => import('@/pages/profitList/DetailLedger')),
  },
  {
    name: routerMap.printingApplyForSheet.name,
    route: routerMap.printingApplyForSheet.route,
    authId: 6016,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/ApplyForSheet'),
    ),
    addRoute: routerMap.printingApplyForSheetAdd.route,
    addRouteAuthId: '1073',
  },
  {
    name: routerMap.printingApplyForSheetAdd.name,
    route: routerMap.printingApplyForSheetAdd.route,
    authId: 1073,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/ApplyForSheetAdd'),
    ),
  },
  {
    name: routerMap.printingApplyForSheetEdit.name,
    route: routerMap.printingApplyForSheetEdit.route,
    authId: 1074,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/ApplyForSheetEdit'),
    ),
  },
  {
    name: routerMap.printingApplyForSheetDetail.name,
    route: routerMap.printingApplyForSheetDetail.route,
    authId: 1075,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/ApplyForSheetView'),
    ),
  },
  {
    name: routerMap.printingNotifySheet.name,
    route: routerMap.printingNotifySheet.route,
    authId: 6017,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/NotifySheet'),
    ),
  },
  {
    name: routerMap.printingNotifySheetDetail.name,
    route: routerMap.printingNotifySheetDetail.route,
    authId: 1078,
    component: createSafeLazy(
      () => import('@/pages/printingSheet/notifySheetDetail/NotifySheetDetail'),
    ),
  },
  {
    name: routerMap.clientStatement.name,
    route: routerMap.clientStatement.route,
    authId: 6023,
    component: createSafeLazy(
      () => import('@/pages/statement/ClientStatement'),
    ),
  },
  {
    name: routerMap.supplierStatement.name,
    route: routerMap.supplierStatement.route,
    authId: 6024,
    component: createSafeLazy(
      () => import('@/pages/statement/SupplierStatement'),
    ),
  },
  {
    name: routerMap.clientStatementDetail.name,
    route: routerMap.clientStatementDetail.route,
    authId: 1079,
    component: createSafeLazy(
      () => import('@/pages/statement/ClientStatementDetail'),
    ),
  },
  {
    name: routerMap.supplierStatementDetail.name,
    route: routerMap.supplierStatementDetail.route,
    authId: 1080,
    component: createSafeLazy(
      () => import('@/pages/statement/SupplierStatementDetail'),
    ),
  },
  {
    name: routerMap.standardProductUpdate.name,
    route: routerMap.standardProductUpdate.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/standardProductUpdate/StandardProductUpdate'),
    ),
  },
  {
    name: routerMap.standardProductReference.name,
    route: routerMap.standardProductReference.route,
    authId: -1,
    component: createSafeLazy(
      () => import('@/pages/standardProductReference/StandardProductReference'),
    ),
  },
  {
    name: routerMap.afterSalesReturn.name,
    route: routerMap.afterSalesReturn.route,
    authId: 6018,
    component: createSafeLazy(
      () => import('@/pages/afterSalesReturn/AfterSalesReturnScreen'),
    ),
  },
  {
    name: routerMap.adjustmentBill.name,
    route: routerMap.adjustmentBill.route,
    authId: 6022,
    addRoute: routerMap.adjustmentBillAdd.route,
    addRouteAuthId: '2264',
    component: createSafeLazy(
      () => import('@/pages/adjustmentBill/AdjustmentBillList'),
    ),
  },
  {
    name: routerMap.adjustmentBillAdd.name,
    route: routerMap.adjustmentBillAdd.route,
    authId: 1081,
    component: createSafeLazy(
      () => import('@/pages/adjustmentBillAdd/AdjustmentBillAdd'),
    ),
  },
  {
    name: routerMap.adjustmentBillEdit.name,
    route: routerMap.adjustmentBillEdit.route,
    authId: 1082,
    component: createSafeLazy(
      () => import('@/pages/adjustmentBillEdit/AdjustmentBillEdit'),
    ),
  },
  {
    name: routerMap.adjustmentBillDetail.name,
    route: routerMap.adjustmentBillDetail.route,
    authId: 1083,
    component: createSafeLazy(
      () => import('@/pages/adjustmentBillDetail/AdjustmentBillDetail'),
    ),
  },
  {
    name: routerMap.inventoryManagementReport.name,
    route: routerMap.inventoryManagementReport.route,
    authId: 6032,
    component: createSafeLazy(
      () =>
        import('@/pages/inventoryManagementReport/InventoryManagementReport'),
    ),
  },
  {
    name: routerMap.inAndOutWarehouseDetail.name,
    route: routerMap.inAndOutWarehouseDetail.route,
    authId: 2352,
    component: createSafeLazy(
      () => import('@/pages/inventoryManagementReport/InAndOutWarehouseDetail'),
    ),
  },
  {
    name: routerMap.manualRecalculateCost.name,
    route: routerMap.manualRecalculateCost.route,
    authId: 6021,
    component: createSafeLazy(
      () => import('@/pages/manualRecalculateCost/ManualRecalculateCost'),
    ),
  },
  {
    name: routerMap.dataMigration.name,
    route: routerMap.dataMigration.route,
    component: createSafeLazy(
      () => import('@/pages/dataMigration/DataMigration'),
    ),
    authId: 6025,
  },
  {
    name: routerMap.dataMigrationFailList.name,
    route: routerMap.dataMigrationFailList.route,
    component: createSafeLazy(
      () =>
        import('@/pages/dataMigration/dataMigrationFail/dataMigrationFailList'),
    ),
    authId: -1,
  },
  {
    name: routerMap.platformCategoryMapping.name,
    route: routerMap.platformCategoryMapping.route,
    component: createSafeLazy(
      () => import('@/pages/platformCategoryMapping/PlatformCategoryMapping'),
    ),
    authId: 2312,
  },
  //任务中心
  {
    name: routerMap.taskManagement.name,
    route: routerMap.taskManagement.route,
    component: createSafeLazy(() => import('@/pages/taskManagement')),
    authId: -1,
  },
  {
    name: routerMap.platformOriginalBill.name,
    route: routerMap.platformOriginalBill.route,
    authId: 6033,
    component: createSafeLazy(
      () => import('@/pages/platformOriginalBill/PlatformOriginBill'),
    ),
  },
  {
    name: routerMap.fieldCustomSetting.name,
    route: routerMap.fieldCustomSetting.route,
    component: createSafeLazy(
      () => import('@/pages/fieldCustomSetting/FieldCustomSetting'),
    ),
    authId: 6031,
  },
  {
    name: routerMap.billsProcessingRules.name,
    route: routerMap.billsProcessingRules.route,
    component: createSafeLazy(
      () => import('@/pages/billsProcessingRules/BillsProcessingRules'),
    ),
    authId: 6034,
  },
  {
    name: routerMap.orderSaleStatistics.name,
    route: routerMap.orderSaleStatistics.route,
    authId: 6037,
    component: createSafeLazy(
      () => import('@/pages/orderSaleStatistics/OrderSaleStatistics'),
    ),
  },
  {
    name: routerMap.incomeStatementAssociation.name,
    route: routerMap.incomeStatementAssociation.route,
    component: createSafeLazy(
      () =>
        import('@/pages/incomeStatementAssociation/IncomeStatementAssociation'),
    ),
    authId: 6035,
  },
  {
    name: routerMap.transactionMgmt.name,
    route: routerMap.transactionMgmt.route,
    component: createSafeLazy(
      () => import('@/pages/transactionMgmt/TransactionMgmt'),
    ),
    authId: 6039,
  },
  {
    name: routerMap.incomeExpenditure.name,
    route: routerMap.incomeExpenditure.route,
    component: createSafeLazy(
      () => import('@/pages/incomeExpenditure/IncomeExpenditure'),
    ),
    authId: 6040,
  },
  {
    name: routerMap.salesTargetManagement.name,
    route: routerMap.salesTargetManagement.route,
    component: createSafeLazy(
      () => import('@/pages/salesTargetManagement/SalesTargetManagement'),
    ),
    authId: 6047,
    addRoute: routerMap.salesTargetSettingAdd.route,
    addRouteAuthId: '2450',
  },
  {
    name: routerMap.salesTargetSettingAdd.name,
    route: routerMap.salesTargetSettingAdd.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesTargetManagement/salesTargetSetting/SalesTargetSettingAdd'
        ),
    ),
    authId: 2450,
  },
  {
    name: routerMap.salesTargetSettingEdit.name,
    route: routerMap.salesTargetSettingEdit.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesTargetManagement/salesTargetSetting/SalesTargetSettingEdit'
        ),
    ),
    authId: 2451,
  },
  {
    name: routerMap.salesTargetSettingView.name,
    route: routerMap.salesTargetSettingView.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesTargetManagement/salesTargetSetting/SalesTargetSettingView'
        ),
    ),
    authId: 2455,
  },
  {
    name: routerMap.salesTargetExecution.name,
    route: routerMap.salesTargetExecution.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/salesTargetManagement/salesTargetExecution/SalesTargetExecution'
        ),
    ),
    authId: 2456,
  },
  {
    name: routerMap.bankCardBind.name,
    route: routerMap.bankCardBind.route,
    component: createSafeLazy(
      () => import('@/pages/bankCardBind/BankCardBind'),
    ),
    authId: -1,
  },
  {
    name: routerMap.accountCenter.name,
    route: routerMap.accountCenter.route,
    component: createSafeLazy(
      () => import('@/pages/accountCenter/AccountCenter'),
    ),
    authId: 6038,
  },
  {
    name: routerMap.realNameAuth.name,
    route: routerMap.realNameAuth.route,
    component: createSafeLazy(
      () => import('@/pages/realNameAuthentication/realNameAuth/RealNameAuth'),
    ),
    authId: -1,
  },
  {
    name: routerMap.easyCasting.name,
    route: routerMap.easyCasting.route,
    component: createSafeLazy(() => import('@/pages/easyCasting/EasyCasting')),
    authId: 6041,
  },
  {
    name: routerMap.applyCreditQuota.name,
    route: routerMap.applyCreditQuota.route,
    component: createSafeLazy(
      () => import('@/pages/applyCreditQuota/ApplyCreditQuota'),
    ),
    authId: -1,
  },
  {
    name: routerMap.easyCastingCheckStand.name,
    route: routerMap.easyCastingCheckStand.route,
    component: createSafeLazy(
      () => import('@/pages/easyCastingCheckStand/EasyCastingCheckStand'),
    ),
    authId: -1,
  },
  {
    name: routerMap.distributeFundsMgmt.name,
    route: routerMap.distributeFundsMgmt.route,
    component: createSafeLazy(
      () => import('@/pages/distributeFundsMgmt/DistributeFundsMgmt'),
    ),
    authId: -1,
  },
  {
    name: routerMap.billReceiptPaymentStatistics.name,
    route: routerMap.billReceiptPaymentStatistics.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/billReceiptPaymentStatistics/BillReceiptPaymentStatistics'
        ),
    ),
    authId: 6048,
  },
  {
    name: routerMap.platformOrderSettlement.name,
    route: routerMap.platformOrderSettlement.route,
    component: createSafeLazy(
      () => import('@/pages/platformOrderSettlement/PlatformOrderSettlement'),
    ),
    authId: 6042,
  },
  {
    name: routerMap.purchaseOperationGuide.name,
    route: routerMap.purchaseOperationGuide.route,
    component: createSafeLazy(
      () => import('@/pages/purchaseOperationGuide/PurchaseOperationGuide'),
    ),
    authId: 6045,
  },
  {
    name: routerMap.inventoryOperationGuide.name,
    route: routerMap.inventoryOperationGuide.route,
    component: createSafeLazy(
      () => import('@/pages/inventoryOperationGuide/InventoryOperationGuide'),
    ),
    authId: 6046,
  },
  {
    name: routerMap.orderOperationGuide.name,
    route: routerMap.orderOperationGuide.route,
    component: createSafeLazy(
      () => import('@/pages/orderOperationGuide/OrderOperationGuide'),
    ),
    authId: 6044,
  },
  {
    name: routerMap.goodsOperationGuide.name,
    route: routerMap.goodsOperationGuide.route,
    component: createSafeLazy(
      () => import('@/pages/goodsOperationGuide/GoodsOperationGuide'),
    ),
    authId: 6043,
  },
  {
    name: routerMap.captureProductConfiguration.name,
    route: routerMap.captureProductConfiguration.route,
    component: createSafeLazy(
      () =>
        import(
          '@/pages/captureProductConfiguration/CaptureProductConfiguration'
        ),
    ),
    authId: -1,
  },
  {
    name: routerMap.erpGoodsCaptureRecord.name,
    route: routerMap.erpGoodsCaptureRecord.route,
    component: createSafeLazy(
      () => import('@/pages/erpGoodsCaptureRecord/ErpGoodsCaptureRecord'),
    ),
    authId: -1,
  },
];

export default mainRoutes;
