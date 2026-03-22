/**
 * 路由路径统一维护
 * - key: 后端提供的页面code
 * - value: 路由配置
 */
export const routerMap = Object.freeze({
  index: {
    name: '首页',
    route: '/index',
  },
  // 选品市场路由
  marketHome: {
    name: '选品市场',
    route: '/marketHome',
  },
  marketSearch: {
    name: '选品市场搜索结果页',
    route: '/marketSearch',
  },
  goodsDetail: {
    name: '商品详情',
    route: '/goodsDetail',
  },
  myCollection: {
    name: '我的收藏',
    route: '/myCollection',
  },
  importResult: {
    name: '导入结果查询',
    route: '/importResult',
  },
  exportResult: {
    name: '导出结果查询',
    route: '/exportResult',
  },

  authorizeSuccess: {
    name: '授权成功',
    route: '/authorizeSuccess',
  },
  notFound: {
    name: '404页面',
    route: '*',
  },
  login: {
    name: '登录页面',
    route: '/login',
  },
  register: {
    name: '注册页面',
    route: '/register',
  },
  publisherManagement: {
    name: '出版社管理',
    route: '/publisherManagement',
  },
  publisherManagementAdd: {
    name: '新增出版社管理',
    route: '/publisherManagementAdd',
  },
  publisherManagementEdit: {
    name: '编辑出版社管理',
    route: '/publisherManagementEdit',
  },
  publisherManagementDetail: {
    name: '出版社详情',
    route: '/publisherManagementDetail',
  },
  supplierCostPrice: {
    name: '供应商价格本',
    route: '/supplierCostPrice',
  },
  priorityOfPriceValue: {
    name: '价格取值优先级',
    route: '/priorityOfPriceValue',
  },
  supplierMgmt: {
    name: '供应商管理',
    route: '/supplierMgmt',
  },
  supplierAdd: {
    name: '新增供应商管理',
    route: '/supplierAdd',
  },
  supplierEdit: {
    name: '供应商编辑',
    route: '/supplierEdit',
  },
  distributorMgmt: {
    name: '客户管理',
    route: '/distributorMgmt',
  },
  distributorAdd: {
    name: '新增客户管理',
    route: '/distributorAdd',
  },
  distributorEdit: {
    name: '客户编辑',
    route: '/distributorEdit',
  },
  warehouseMgmt: {
    name: '仓库管理',
    route: '/warehouseMgmt',
  },
  warehouseAdd: {
    name: '新增仓库',
    route: '/warehouseAdd',
  },
  warehouseEdit: {
    name: '编辑仓库',
    route: '/warehouseEdit',
  },
  staffInfo: {
    name: '职员信息',
    route: '/staffInfo',
  },
  staffInfoAdd: {
    name: '新增职员',
    route: '/staffInfoAdd',
  },
  staffInfoEdit: {
    name: '编辑职员',
    route: '/staffInfoEdit',
  },
  staffInfoDetail: {
    name: '职员详情',
    route: '/staffInfoDetail',
  },
  rolesManagement: {
    name: '角色及权限管理',
    route: '/rolesManagement',
  },
  bookInfo: {
    name: '图书标品',
    route: '/bookInfo',
  },
  bookInfoAdd: {
    name: '新增图书标品',
    route: '/bookInfoAdd',
  },
  bookInfoEdit: {
    name: '图书标品编辑',
    route: '/bookInfoEdit',
  },
  bookInfoView: {
    name: '图书标品详情',
    route: '/bookInfoView',
  },
  goodsInfo: {
    name: '商品信息',
    route: '/goodsInfo',
  },
  goodsInfoAdd: {
    name: '新增商品',
    route: '/goodsInfoAdd',
  },
  goodsInfoEdit: {
    name: '编辑商品',
    route: '/goodsInfoEdit',
  },
  goodsInfoView: {
    name: '商品详情',
    route: '/goodsInfoView',
  },
  /** 组合商品列表 */
  combinationGoods: {
    name: '组合商品',
    route: '/combinationGoods',
  },
  /** 组合商品新增 */
  combinationGoodsAdd: {
    name: '新增组合商品',
    route: '/combinationGoodsAdd',
  },
  /** 组合商品编辑 */
  combinationGoodsEdit: {
    name: '编辑组合商品',
    route: '/combinationGoodsEdit',
  },
  /** 组合商品详情 */
  combinationGoodsView: {
    name: '组合商品详情',
    route: '/combinationGoodsView',
  },
  /** 分销组合商品新增 */
  distributionCombinationGoodsAdd: {
    name: '新增组合商品',
    route: '/distributionCombinationGoodsAdd',
  },
  /** 分销组合商品编辑 */
  distributionCombinationGoodsEdit: {
    name: '编辑组合商品',
    route: '/distributionCombinationGoodsEdit',
  },
  /** 分销组合商品详情 */
  distributionCombinationGoodsView: {
    name: '分销组合商品详情',
    route: '/distributionCombinationGoodsView',
  },
  /** 分销商品新增 */
  distributionGoodsInfoAdd: {
    name: '新增商品',
    route: '/distributionGoodsInfoAdd',
  },
  /** 分销商品编辑 */
  distributionGoodsInfoEdit: {
    name: '编辑商品',
    route: '/distributionGoodsInfoEdit',
  },
  /** 分销商品详情 */
  distributionGoodsInfoView: {
    name: '分销商品详情',
    route: '/distributionGoodsInfoView',
  },
  goodsInfoDraft: {
    name: '商品草稿',
    route: '/goodsInfoDraft',
  },
  goodsStoreInfoAdd: {
    name: '新增平台资料',
    route: '/goodsStoreInfoAdd',
  },
  goodsStoreInfoEdit: {
    name: '编辑平台资料',
    route: '/goodsStoreInfoEdit',
  },
  goodsStoreInfoView: {
    name: '平台资料详情',
    route: '/goodsStoreInfoView',
  },
  goodsStoreInfo: {
    name: '平台铺货资料',
    route: '/goodsStoreInfo',
  },
  storeGoods: {
    name: '店铺商品管理',
    route: '/storeGoods',
  },
  commodityPriceControlManagement: {
    name: '商品控价管理',
    route: '/commodityPriceControlManagement',
  },
  productListingMgmt: {
    name: '上下架记录',
    route: '/productListingMgmt',
  },
  financeIncome: {
    name: '收入项目',
    route: '/financeIncome',
  },
  financeFee: {
    name: '费用项目',
    route: '/financeFee',
  },
  promotionStrategy: {
    name: '促销规则',
    route: '/promotionStrategy',
  },
  shopManagement: {
    name: '店铺管理',
    route: '/shopManagement',
  },
  financeSettle: {
    name: '结算方式',
    route: '/financeSettle',
  },
  userLogistics: {
    name: '物流公司和电子面单',
    route: '/userLogistics',
  },
  distributionGoodsMgmt: {
    name: '分销商品管理',
    route: '/distributionGoodsMgmt',
  },
  financeAccountMgmt: {
    name: '账户管理',
    route: '/financeAccountMgmt',
  },
  financeAccountDetail: {
    name: '明细账本',
    route: '/financeAccountDetail',
  },
  distributionPrice: {
    name: '分销价格设置',
    route: '/distributionPrice',
  },
  promotionStrategyAdd: {
    name: '新增促销规则',
    route: '/promotionStrategyAdd',
  },
  promotionStrategyEdit: {
    name: '编辑促销规则',
    route: '/promotionStrategyEdit',
  },
  promotionStrategyCopy: {
    name: '新增促销规则',
    route: '/promotionStrategyCopy',
  },
  contentZone: {
    name: '内容专区',
    route: '/contentZone',
  },
  originalOrderManagement: {
    name: '原始订单',
    route: '/originalOrderManagement',
  },
  orderManagement: {
    name: '订单处理',
    route: '/orderManagement',
  },
  inWarehouseManagement: {
    name: '采购入库单',
    route: '/inWarehouseManagement',
  },
  inWarehouseAdd: {
    name: '新增采购入库单',
    route: '/inWarehouseAdd',
  },
  inWarehouseEdit: {
    name: '编辑采购入库单',
    route: '/inWarehouseEdit',
  },
  inWarehouseDetail: {
    name: '入库单详情',
    route: '/inWarehouseDetail',
  },
  outWarehouseManagement: {
    name: '销售出库单',
    route: '/outWarehouseManagement',
  },
  outWarehouseAdd: {
    name: '新增销售出库单',
    route: '/outWarehouseAdd',
  },
  outWarehouseEdit: {
    name: '编辑销售出库单',
    route: '/outWarehouseEdit',
  },
  outWarehouseDetail: {
    name: '出库单详情',
    route: '/outWarehouseDetail',
  },
  procurementReturnMgmt: {
    name: '采购退货单',
    route: '/procurementReturnMgmt',
  },
  procurementReturnAdd: {
    name: '新增采购退货单',
    route: '/procurementReturnAdd',
  },
  procurementReturnEdit: {
    name: '编辑采购退货单',
    route: '/procurementReturnEdit',
  },
  procurementReturnDetail: {
    name: '采购退货单详情',
    route: '/procurementReturnDetail',
  },
  systemConfiguration: {
    name: '系统配置',
    route: '/systemConfiguration',
  },
  afterSaleOrderList: {
    name: '售后处理',
    route: '/afterSaleOrderManagement',
  },
  afterSaleOrderAdd: {
    name: '新建售后订单',
    route: '/afterSaleOrderAdd',
  },
  mallDeduction: {
    name: '商城扣费设置',
    route: '/mallDeduction',
  },
  qimenLog: {
    name: '奇门日志',
    route: '/qimenLog',
  },
  orderAdd: {
    name: '新建订单',
    route: '/orderAdd',
  },
  advancePaymentBill: {
    name: '预付款单',
    route: '/advancePaymentBill',
  },
  advancePaymentBillAdd: {
    name: '新增预付款单',
    route: '/advancePaymentBillAdd',
  },
  advancePaymentBillEdit: {
    name: '编辑预付款单',
    route: '/advancePaymentBillEdit',
  },
  advancePaymentBillDetail: {
    name: '预付款单详情',
    route: '/advancePaymentBillDetail',
  },
  advanceReceivedBill: {
    name: '预收款单',
    route: '/advanceReceivedBill',
  },
  advanceReceivedBillAdd: {
    name: '新增预收款单',
    route: '/advanceReceivedBillAdd',
  },
  advanceReceivedBillEdit: {
    name: '编辑预收款单',
    route: '/advanceReceivedBillEdit',
  },
  advanceReceivedBillDetail: {
    name: '预收款单详情',
    route: '/advanceReceivedBillDetail',
  },
  receivedBill: {
    name: '收款单',
    route: '/receivedBill',
  },
  receivedBillAdd: {
    name: '新增收款单',
    route: '/receivedBillAdd',
  },
  receivedBillEdit: {
    name: '编辑收款单',
    route: '/receivedBillEdit',
  },
  receivedBillView: {
    name: '收款单详情',
    route: '/receivedBillView',
  },
  receivedBillSettle: {
    name: '编辑收款单', // 结算收款单
    route: '/receivedBillSettle',
  },
  payBillList: {
    name: '付款单',
    route: '/payBillList',
  },
  payBillAdd: {
    name: '新增付款单',
    route: '/payBillAdd',
  },
  payBillEdit: {
    name: '编辑付款单',
    route: '/payBillEdit',
  },
  payBillView: {
    name: '付款单详情',
    route: '/payBillView',
  },
  payBillSettle: {
    name: '编辑付款单', // 结算付款单
    route: '/payBillSettle',
  },
  expenseSheetList: {
    name: '费用单',
    route: '/expenseSheetList',
  },
  expenseSheetAdd: {
    name: '新增费用单',
    route: '/expenseSheetAdd',
  },
  expenseSheetEdit: {
    name: '编辑费用单',
    route: '/expenseSheetEdit',
  },
  expenseSheetView: {
    name: '费用单详情',
    route: '/expenseSheetView',
  },
  otherIncomeSheetList: {
    name: '其他收入单',
    route: '/otherIncomeSheetList',
  },
  otherIncomeSheetAdd: {
    name: '新增其他收入单',
    route: '/otherIncomeSheetAdd',
  },
  otherIncomeSheetEdit: {
    name: '编辑其他收入单',
    route: '/otherIncomeSheetEdit',
  },
  otherIncomeSheetView: {
    name: '其他收入单详情',
    route: '/otherIncomeSheetView',
  },
  distributeJudgeStrategy: {
    name: '分销判断策略',
    route: '/distributeJudgeStrategy',
  },
  distributeJudgeStrategyAdd: {
    name: '新增分销判断策略',
    route: '/distributeJudgeStrategyAdd',
  },
  distributeJudgeStrategyEdit: {
    name: '编辑分销判断策略',
    route: '/distributeJudgeStrategyEdit',
  },
  orderStrategy: {
    name: '订单配置',
    route: '/orderStrategy',
  },
  orderIntelligentAuditStrategyAdd: {
    name: '新增智能审核策略',
    route: '/orderIntelligentAuditStrategyAdd',
  },
  orderIntelligentAuditStrategyEdit: {
    name: '编辑智能审核策略',
    route: '/orderIntelligentAuditStrategyEdit',
  },
  orderPretreatmentStrategyAdd: {
    name: '新增预处理策略',
    route: '/orderPretreatmentStrategyAdd',
  },
  orderPretreatmentStrategyEdit: {
    name: '编辑预处理策略',
    route: '/orderPretreatmentStrategyEdit',
  },
  orderFreeGiftStrategyAdd: {
    name: '新增赠品策略',
    route: '/orderFreeGiftStrategyAdd',
  },
  orderFreeGiftStrategyEdit: {
    name: '编辑赠品策略',
    route: '/orderFreeGiftStrategyEdit',
  },
  orderSplitStrategyAdd: {
    name: '新增拆单策略',
    route: '/orderSplitStrategyAdd',
  },
  orderSplitStrategyEdit: {
    name: '编辑拆单策略',
    route: '/orderSplitStrategyEdit',
  },
  orderIntelligentExpressStrategyAdd: {
    name: '新增智能快递策略',
    route: '/orderIntelligentExpressStrategyAdd',
  },
  orderIntelligentExpressStrategyEdit: {
    name: '编辑智能快递策略',
    route: '/orderIntelligentExpressStrategyEdit',
  },
  orderSmartSplitWarehouseStrategyAdd: {
    name: '新增智能分仓策略',
    route: '/orderSmartSplitWarehouseStrategyAdd',
  },
  orderSmartSplitWarehouseStrategyEdit: {
    name: '编辑智能分仓策略',
    route: '/orderSmartSplitWarehouseStrategyEdit',
  },
  orderSmartSplitWarehouseStockStrategyAdd: {
    name: '新增智能分仓(按库存)策略',
    route: '/orderSmartSplitWarehouseStockStrategyAdd',
  },
  orderSmartSplitWarehouseStockStrategyEdit: {
    name: '编辑智能分仓(按库存)策略',
    route: '/orderSmartSplitWarehouseStockStrategyEdit',
  },
  contactSetting: {
    name: '联系人设置',
    route: '/contactSetting',
  },
  fareCost: {
    name: '运费成本模板',
    route: '/fareCost',
  },
  fareCostAdd: {
    name: '新增运费成本模板',
    route: '/fareCostAdd',
  },
  fareCostEdit: {
    name: '编辑运费成本模板',
    route: '/fareCostEdit',
  },
  goodsCandidatePool: {
    name: '待选品库',
    route: '/goodsCandidatePool',
  },
  supplierDistributionMall: {
    name: '供应商分销商城',
    route: '/supplierDistributionMall',
  },
  supplierDistributionMallDetail: {
    name: '分销商城管理',
    route: '/supplierDistributionMallDetail',
  },
  inventoryQuery: {
    name: '库存查询',
    route: '/inventoryQuery',
  },
  inventoryWarehouseQuery: {
    name: '分仓库存查询',
    route: '/inventoryWarehouseQuery',
  },
  inventoryWarehouseQueryByActual: {
    name: '实际库存变动明细',
    route: '/inventoryWarehouseQueryByActual',
  },
  inventoryWarehouseQueryByCanBeShipped: {
    name: '可发货库存占用明细',
    route: '/inventoryWarehouseQueryByCanBeShipped',
  },
  inventoryWarehouseQueryByMarketable: {
    name: '可销售库存占用明细',
    route: '/inventoryWarehouseQueryByMarketable',
  },
  inventoryCheck: {
    name: '库存盘点',
    route: '/inventoryCheck',
  },
  inventoryCheckAdd: {
    name: '新增盘点',
    route: '/inventoryCheckAdd',
  },
  inventoryCheckEdit: {
    name: '编辑盘点',
    route: '/inventoryCheckEdit',
  },
  inventoryCheckDetail: {
    name: '盘点详情',
    route: '/inventoryCheckDetail',
  },
  inventoryReportLoss: {
    name: '报损单',
    route: '/inventoryReportLoss',
  },
  inventoryReportLossAdd: {
    name: '新增报损单',
    route: '/inventoryReportLossAdd',
  },
  inventoryReportLossEdit: {
    name: '编辑报损单',
    route: '/inventoryReportLossEdit',
  },
  inventoryReportLossDetail: {
    name: '报损单详情',
    route: '/inventoryReportLossDetail',
  },
  inventoryReportOverFlow: {
    name: '报溢单',
    route: '/inventoryReportOverFlow',
  },
  inventoryReportOverFlowAdd: {
    name: '新增报溢单',
    route: '/inventoryReportOverFlowAdd',
  },
  inventoryReportOverFlowEdit: {
    name: '编辑报溢单',
    route: '/inventoryReportOverFlowEdit',
  },
  inventoryReportOverFlowDetail: {
    name: '报溢单详情',
    route: '/inventoryReportOverFlowDetail',
  },
  inventoryAllotOut: {
    name: '调拨出库单',
    route: '/inventoryAllotOut',
  },
  inventoryAllotOutAdd: {
    name: '新增调拨出库单',
    route: '/inventoryAllotOutAdd',
  },
  inventoryAllotOutEdit: {
    name: '编辑调拨出库单',
    route: '/inventoryAllotOutEdit',
  },
  inventoryAllotOutDetail: {
    name: '调拨出库单详情',
    route: '/inventoryAllotOutDetail',
  },
  inventoryAllotIn: {
    name: '调拨入库单',
    route: '/inventoryAllotIn',
  },
  inventoryAllotInAdd: {
    name: '新增调拨入库单',
    route: '/inventoryAllotInAdd',
  },
  inventoryAllotInEdit: {
    name: '编辑调拨入库单',
    route: '/inventoryAllotInEdit',
  },
  inventoryAllotInDetail: {
    name: '调拨入库单详情',
    route: '/inventoryAllotInDetail',
  },
  inventoryGoodsPriceAdjustment: {
    name: '成本调价单',
    route: '/inventoryGoodsPriceAdjustment',
  },
  inventoryGoodsPriceAdjustmentAdd: {
    name: '新增成本调价单',
    route: '/inventoryGoodsPriceAdjustmentAdd',
  },
  inventoryGoodsPriceAdjustmentEdit: {
    name: '编辑成本调价单',
    route: '/inventoryGoodsPriceAdjustmentEdit',
  },
  inventoryGoodsPriceAdjustmentDetail: {
    name: '成本调价单详情',
    route: '/inventoryGoodsPriceAdjustmentDetail',
  },
  otherInWarehouse: {
    name: '其他入库单',
    route: '/otherInWarehouseList',
  },
  otherInWarehouseAdd: {
    name: '新增其他入库单',
    route: '/otherInWarehouseAdd',
  },
  otherInWarehouseEdit: {
    name: '编辑其他入库单',
    route: '/otherInWarehouseEdit',
  },
  otherInWarehouseDetail: {
    name: '其他入库单详情',
    route: '/otherInWarehouseDetail',
  },
  otherOutWarehouse: {
    name: '其他出库单',
    route: '/otherOutWarehouseList',
  },
  otherOutWarehouseAdd: {
    name: '新增其他出库单',
    route: '/OtherOutWarehouseAdd',
  },
  otherOutWarehouseEdit: {
    name: '编辑其他出库单',
    route: '/otherOutWarehouseEdit',
  },
  otherOutWarehouseDetail: {
    name: '其他出库单详情',
    route: '/otherOutWarehouseDetail',
  },
  overdueReceivables: {
    name: '超期应收款',
    route: '/overdueReceivables',
  },
  fareTemplate: {
    name: '运费收入模板',
    route: '/fareTemplate',
  },
  fareTemplateAdd: {
    name: '新增运费收入模板',
    route: '/fareTemplateAdd',
  },
  fareTemplateEdit: {
    name: '编辑运费收入模板',
    route: '/fareTemplateEdit',
  },
  cloudWarehouseConsole: {
    name: '云仓控制台',
    route: '/cloudWarehouseConsole',
  },
  receivableSummary: {
    name: '应收账款汇总',
    route: '/receivableSummary',
  },
  payableSummary: {
    name: '应付账款汇总',
    route: '/payableSummary',
  },
  receivableDetail: {
    name: '应收明细',
    route: '/receivableDetail',
  },
  payableDetail: {
    name: '应付明细',
    route: '/payableDetail',
  },
  preReceivableDetail: {
    name: '预收明细',
    route: '/preReceivableDetail',
  },
  prePayableDetail: {
    name: '预付明细',
    route: '/prePayableDetail',
  },
  clientReconciliation: {
    name: '客户对账',
    route: '/clientReconciliation',
  },
  providerReconciliation: {
    name: '供应商对账',
    route: '/providerReconciliation',
  },
  clientShareBill: {
    name: '客户账单',
    route: '/clientShareBill',
  },
  providerShareBill: {
    name: '供应商账单',
    route: '/providerShareBill',
  },
  initialInventory: {
    name: '期初库存',
    route: '/initialInventory',
  },
  initialReceivablePayable: {
    name: '期初应收应付',
    route: '/initialReceivablePayable',
  },
  initialAccountBalance: {
    name: '期初账户余额',
    route: '/initialAccountBalance',
  },
  saleGrossProfitStatistics: {
    name: '销售毛利统计',
    route: '/saleGrossProfitStatistics',
  },
  saleDetailStatistics: {
    name: '销售明细统计',
    route: '/saleDetailStatistics',
  },
  purchaseCollectStatistics: {
    name: '采购汇总统计',
    route: '/purchaseCollectStatistics',
  },
  purchaseDetailStatistics: {
    name: '采购明细统计',
    route: '/purchaseDetailStatistics',
  },
  enterpriseInfo: {
    name: '企业信息',
    route: '/enterpriseInfo',
  },
  enterpriseRealNameAuth: {
    name: '企业实名认证',
    route: '/enterpriseRealNameAuth',
  },
  platformSupplyAuth: {
    name: '平台供货认证',
    route: '/platformSupplyAuth',
  },
  systemLog: {
    name: '系统日志',
    route: '/systemLog',
  },
  printTemplateManagement: {
    name: '打印模板',
    route: '/printTemplateManagement',
  },
  logisticsTemplateAdd: {
    name: '新增物流打印模板',
    route: '/logisticsTemplateAdd',
  },
  logisticsTemplateEdit: {
    name: '编辑物流打印模板',
    route: '/logisticsTemplateEdit',
  },
  customTemplateAdd: {
    name: '新增其他打印模板',
    route: '/customTemplateAdd',
  },
  customTemplateEdit: {
    name: '编辑其他打印模板',
    route: '/customTemplateEdit',
  },
  availableDistributeCreditList: {
    name: '分销可用额度',
    route: '/availableDistributeCreditList',
  },
  lineOfCreditChangeRecords: {
    name: '信用额度变更单',
    route: '/lineOfCreditChangeRecords',
  },
  storeSettings: {
    name: '铺货设置',
    route: '/storeSettings',
  },
  storeSettingsDetail: {
    name: '铺货设置详情',
    route: '/storeSettingsDetail',
  },
  salesReturnedList: {
    name: '销售退货单',
    route: '/salesReturnedList',
  },
  salesReturnedAdd: {
    name: '新增销售退货单',
    route: '/salesReturnedAdd',
  },
  salesReturnedDetail: {
    name: '销售退货单详情',
    route: '/salesReturnedDetail',
  },
  salesReturnedEdit: {
    name: '编辑销售退货单',
    route: '/salesReturnedEdit',
  },
  inventorySync: {
    name: '库存同步',
    route: '/inventorySync',
  },
  inventorySyncRules: {
    name: '库存同步规则',
    route: '/inventorySyncRules',
  },
  inventorySyncLog: {
    name: '库存同步日志',
    route: '/inventorySyncLog',
  },
  printShipment: {
    name: '打单发货',
    route: '/printShipment',
  },
  mallPromotionChannels: {
    name: '商城推广渠道',
    route: '/mallPromotionChannels',
  },
  mallPromotionChannelsDetail: {
    name: '推广渠道详情',
    route: '/mallPromotionChannelsDetail',
  },
  /** 采购订单 */
  purchaseOrder: {
    name: '采购订单',
    route: '/purchaseOrder',
  },
  purchaseOrderAdd: {
    name: '新增采购订单',
    route: '/purchaseOrderAdd',
  },
  purchaseOrderEdit: {
    name: '编辑采购订单',
    route: '/purchaseOrderEdit',
  },
  purchaseOrderDetail: {
    name: '采购订单详情',
    route: '/purchaseOrderDetail',
  },
  afterSaleAuto: {
    name: '售后自动化',
    route: '/afterSaleAuto',
  },
  afterSaleAutoStrategyAdd: {
    name: '新增售后自动化',
    route: '/strategyAdd',
  },
  afterSaleAutoStrategyEdit: {
    name: '编辑售后自动化',
    route: '/strategyEdit',
  },
  weigh: {
    name: '称重',
    route: '/weigh',
  },
  logisticsReconciliation: {
    name: '物流对账',
    route: '/logisticsReconciliation',
  },
  materialPackAdmin: {
    name: '素材库管理',
    route: '/materialPackAdmin',
  },
  profitList: {
    name: '业务利润统计',
    route: '/profitList',
  },
  profitDetailLedger: {
    // 利润表的明细账本
    name: '明细账本',
    route: '/profitDetailLedger',
  },
  inspectGoods: {
    name: '验货',
    route: '/inspectGoods',
  },
  scanShipment: {
    name: '扫描发货',
    route: '/scanShipment',
  },
  printingNotifySheet: {
    name: '印刷通知单',
    route: '/printingNotifySheet',
  },
  printingApplyForSheet: {
    name: '印刷申请单',
    route: '/printingApplyForSheet',
  },
  printingApplyForSheetAdd: {
    name: '新增印刷申请单',
    route: '/printingApplyForSheetAdd',
  },
  printingApplyForSheetEdit: {
    name: '编辑印刷申请单',
    route: '/printingApplyForSheetEdit',
  },
  printingApplyForSheetDetail: {
    name: '印刷申请单详情',
    route: '/printingApplyForSheetDetail',
  },
  printingNotifySheetDetail: {
    name: '印刷通知单详情',
    route: '/printingNotifySheetDetail',
  },
  standardProductUpdate: {
    name: '标品更新',
    route: '/standardProductUpdate',
  },
  standardProductReference: {
    name: '标品引用',
    route: '/standardProductReference',
  },
  clientStatement: {
    name: '客户对账单',
    route: '/clientStatement',
  },
  supplierStatement: {
    name: '供应商对账单',
    route: '/supplierStatement',
  },
  // 客户对账单详情
  clientStatementDetail: {
    name: '对账单详情',
    route: '/clientStatementDetail',
  },
  // 供应商对账单详情
  supplierStatementDetail: {
    name: '对账单详情',
    route: '/supplierStatementDetail',
  },
  // 客户对账单分享
  clientStatementShare: {
    name: '分享对账单',
    route: '/clientStatementShare',
  },
  // 供应商对账单分享
  supplierStatementShare: {
    name: '分享对账单',
    route: '/supplierStatementShare',
  },
  afterSalesReturn: {
    name: '售后退件登记',
    route: '/afterSalesReturn',
  },
  freeLogin: {
    name: '免密登录',
    route: '/freeLogin',
  },
  adjustmentBill: {
    name: '调账单',
    route: '/adjustmentBill',
  },
  adjustmentBillAdd: {
    name: '新增调账单',
    route: '/adjustmentBillAdd',
  },
  adjustmentBillEdit: {
    name: '编辑调账单',
    route: '/adjustmentBillEdit',
  },
  adjustmentBillDetail: {
    name: '调账单详情',
    route: '/adjustmentBillDetail',
  },
  inventoryManagementReport: {
    name: '进销存报表',
    route: '/inventoryManagementReport',
  },
  inAndOutWarehouseDetail: {
    name: '出入库明细',
    route: '/inAndOutWarehouseDetail',
  },
  manualRecalculateCost: {
    name: '手工核算成本',
    route: '/manualRecalculateCost',
  },
  dataMigration: {
    name: '一键搬移',
    route: '/dataMigration',
  },
  dataMigrationFailList: {
    name: '搬移失败清单',
    route: '/dataMigrationFailList',
  },
  platformCategoryMapping: {
    name: '平台类目映射',
    route: '/platformCategoryMapping',
  },
  externalSystemConnection: {
    name: '三方系统对接',
    route: '/externalSystemConnection',
  },
  //任务中心
  taskManagement: {
    name: '其他任务',
    route: '/taskManagement',
  },
  platformOriginalBill: {
    name: '平台原始账单',
    route: '/platformOriginalBill',
  },
  fieldCustomSetting: {
    name: '商品字段自定义',
    route: '/fieldCustomSetting',
  },
  billsProcessingRules: {
    name: '账单处理规则',
    route: '/billsProcessingRules',
  },
  orderSaleStatistics: {
    name: '订单销售统计',
    route: '/orderSaleStatistics',
  },
  incomeStatementAssociation: {
    name: '利润表费用项目关联',
    route: '/incomeStatementAssociation',
  },
  transactionMgmt: {
    name: '交易管理',
    route: '/transactionMgmt',
  },
  incomeExpenditure: {
    name: '收支明细',
    route: '/incomeExpenditure',
  },
  salesTargetManagement: {
    name: '销售目标管理',
    route: '/salesTargetManagement',
  },
  // 销售目标设置详情
  salesTargetSettingView: {
    name: '销售目标设置',
    route: '/salesTargetSettingView',
  },
  salesTargetSettingAdd: {
    name: '新增销售目标设置',
    route: '/salesTargetSettingAdd',
  },
  salesTargetSettingEdit: {
    name: '编辑销售目标设置',
    route: '/salesTargetSettingEdit',
  },
  salesTargetExecution: {
    name: '目标执行情况',
    route: '/salesTargetExecution',
  },
  bankCardBind: {
    name: '银行卡绑定',
    route: '/bankCardBind',
  },
  accountCenter: {
    name: '账户中心',
    route: '/accountCenter',
  },
  realNameAuth: {
    name: '实名认证',
    route: '/realNameAuth',
  },
  realNameAuthNoLogin: {
    name: '实名认证', // iwatch2-用户管理跳转实名认证
    route: '/realNameAuthNoLogin',
  },

  easyCasting: {
    name: '易投流',
    route: '/easyCasting',
  },
  applyCreditQuota: {
    name: '申请授信额度',
    route: '/applyCreditQuota',
  },
  easyCastingCheckStand: {
    name: '收银台',
    route: '/easyCastingCheckStand',
  },
  distributeFundsMgmt: {
    name: '分销资金管理',
    route: '/distributeFundsMgmt',
  },
  //1.9新增菜单
  billReceiptPaymentStatistics: {
    name: '单据收付款统计',
    route: '/billReceiptPaymentStatistics',
  },
  platformOrderSettlement: {
    name: '平台订单对账及核销',
    route: '/platformOrderSettlement',
  },

  purchaseOperationGuide: {
    name: '采购操作指引',
    route: '/purchaseOperationGuide',
  },
  inventoryOperationGuide: {
    name: '库存操作指引',
    route: '/inventoryOperationGuide',
  },
  orderOperationGuide: {
    name: '订单操作指引',
    route: '/orderOperationGuide',
  },
  goodsOperationGuide: {
    name: '商品操作指引',
    route: '/goodsOperationGuide',
  },
  captureProductConfiguration: {
    name: '抓取商品配置',
    route: '/captureProductConfiguration',
  },
  erpGoodsCaptureRecord: {
    name: 'ERP商品抓取记录',
    route: '/erpGoodsCaptureRecord',
  },
}) satisfies Record<string, RouterMapType>;
