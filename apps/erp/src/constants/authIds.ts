export const globalAuthIdsMap = {
  globalAuth: {
    /** 成本查看权限 */
    cost: '1',
  },
};

/**
 * 统一维护系统中用到的authId
 * 业务功能id，菜单权限id
 */
export const authIdsMap = {
  /** 平台铺货资料 */
  goodsStoreInfo: {
    export: '2181',
    /** 批量铺货 */
    batchRollout: '952',
    /***修改资料编码/规格编码 */
    editGoodsInfoCode: '2320',
    /***一键生成铺货资料 */
    generateDistributionMaterial: '2355',
    /***更新铺货 */
    batchUpdateRollout: '2309',
  },
  /** 采购订单 */
  purchaseOrder: {
    access: '2140',
    detail: '2168',
    add: '2141',
    batchDelete: '2142',
    edit: '2143',
    delete: '2144',
    cancel: '2145',
    stop: '2306',
    updateRemark: '2408',
    publishWarehouse: '2407',
  },
  /****采购入库单 */
  purchaseInWareHouseOrder: {
    updateRemark: '2410',
    returnGoods: '2409',
  },
  /***采购退货 */
  purchaseReturnOrder: {
    updateRemark: '2411',
  },
  /** 店铺管理 */
  shopManagement: {
    access: '171',
    billPullAuth: '2367',
    /**授权 */
    authorize: '175',
    /**面单授权 */
    expressSheetAuthorize: '176',
  },
  /** 职员信息 */
  staffInfo: {
    access: '157',
    departmentAdd: '158',
    departmentEdit: '159',
    departmentDelete: '160',
    add: '161',
    detail: '291',
    edit: '162',
    delete: '163',
    enable: '164',
    disable: '165',
    bindWechat: '880',
    unbindWechat: '881',
    setLoginOpen: '2208',
    bindDataPermission: '2209',
  },
  /** 角色及权限管理 */
  roleAndPermissionSetting: {
    access: '167',
    add: '168',
    edit: '169',
    delete: '170',
  },
  /** 商品信息 */
  goodsInfo: {
    access: '62',
    add: '63',
    edit: '64',
    multiSupplierImport: '2380',
    /***修改资料编码/规格编码 */
    editGoodsInfoCode: '2318',
    /***分销控价 */
    distributionPriceControl: '2358',
    /**推送至云仓 */
    pushToCloudWarehouse: '2442',
  },
  /***组合商品 */
  combinationGoods: {
    view: '791',
    /**修改组合编码 */
    editGoodsInfoCode: '2319',
    /***批量导入新增 */
    batchImport: '792',
    /***修改 */
    batchUpdate: '793',
    /**批量关联/取消素材包 */
    batchBindOrUnbindMaterialPackage: '793',
    /***查看固定成本价 */
    viewFixedCost: '2360',
    /***分销控价 */
    distributionPriceControl: '2376',
  },
  shopGoodsManagement: {
    /***批量生成本地商品 */
    batchGenLocalGoods: '2356',
    /***批量生成本地商品设置 */
    genLocalGoodsSetting: '2357',
    /***修改店铺规格编码 */
    modifyStoreSpecificationCode: '2437',
    /***手工下载 */
    manualDownload: '86',
    /***下载并生成本地商品 */
    downloadStoreGoods: '87',
  },
  /** 库存同步 */
  inventorySync: {
    access: '989',
  },
  /** 费用单 */
  expenseSheetList: {
    add: '934',
    edit: '935',
    deleteConfirm: '936',
    deleteDraft: '937',
    detail: '2057',
    export: '2192',
    import: '2386',
  },
  /** 其他收入单 */
  otherIncomeSheetList: {
    add: '929',
    edit: '930',
    deleteConfirm: '931',
    deleteDraft: '932',
    detail: '2056',
    export: '2193',
  },
  /** 付款单 */
  payBillList: {
    add: '924',
    edit: '925',
    deleteConfirm: '926',
    deleteDraft: '927',
    detail: '2055',
    export: '2189',
    check: '2092',
    settle: '2270',
  },
  /** 收款单 */
  receivedBill: {
    add: '798',
    edit: '799',
    deleteConfirm: '800',
    deleteDraft: '801',
    detail: '2051',
    export: '2188',
    check: '2089',
    settle: '2269',
  },
  /** 调账单 */
  adjustmentBill: {
    add: '2264',
    edit: '2265',
    delete: '2266',
    deleteDraft: '2267',
    detail: '2268',
  },
  /** 客户对账 */
  clientReconciliation: {
    create: '2271',
    /** 添加到历史对账单 */
    addToHistoryReconciliation: '2272',
  },
  /** 供应商对账 */
  providerReconciliation: {
    create: '2286',
    addToHistoryReconciliation: '2287',
  },
  /** 客户对账单 */
  clientStatement: {
    create: '2274',
    /** 核实对账单 */
    confirm: '2275',
    /** 标记对账完成 */
    mark: '2277',
    /** 设置最后还款时间 */
    setTime: '2278',
    delete: '2279',
    detail: '2280',
    /** 分享对账单 */
    share: '2281',
    /** 修改账单备注 */
    remark: '2283',
    /** 下载账单 */
    download: '2284',
    /** 上传发票 */
    upload: '2285',
  },
  /** 供应商对账单 */
  supplierStatement: {
    create: '2289',
    /** 核实对账单 */
    confirm: '2290',
    /** 标记对账完成 */
    mark: '2292',
    delete: '2294',
    detail: '2295',
    /** 分享对账单 */
    share: '2296',
    /** 修改账单备注 */
    remark: '2298',
    /** 下载账单 */
    download: '2299',
    /** 上传发票 */
    upload: '2300',
  },
  /***订单管理相关权限 */
  order: {
    audit: '753',
    exception: '762',
    cancel: '776',
    editExpress: '763',
    applyAfterSale: '2317',
    /**标记虚拟发货 */
    markVirtualDelivery: '2385',
    /**补发原商品 */
    supplyAgainOriginalGoods: '2444',
  },
  /** 平台类目映射 */
  platformCategoryMapping: {
    add: '2313',
    del: '2315',
    edit: '2314',
  },
  /** 分销商品管理 */
  distributionGoodsMgmt: {
    /** 批量铺货 */
    batchRollout: '955',
    /***更新铺货 */
    batchUpdateRollout: '2311',
  },
  /** 三方系统对接 */
  externalSystemConnection: {
    add: '2330',
    /** 抓取商品 */
    captureProducts: '2438',

    /** 抓取商品设置 */
    captureProductsSetting: '2439',
    /** 抓取商品类目 */
    captureProductCategories: '2440',
  },
  /** 预付款单 */
  advancePaymentBill: {
    add: '808',
    edit: '809',
    detail: '2053',
    del: '810',
    synergyAudit: '2091',
    batchDel: '811',
  },
  /** 预收款单 */
  advanceReceivedBill: {
    add: '803',
    edit: '804',
    detail: '2052',
    del: '805',
    synergyAudit: '2090',
    batchDel: '806',
  },
  /** 销售出库单 */
  outWarehouseManagement: {
    add: '784',
    delete: '787',
    edit: '785',
    cancel: '2354',
    updateRemark: '2412',
  },
  /** 销售退货单 */
  salesReturnedManagement: {
    cancel: '2353',
    updateRemark: '2413',
  },
  /**库存盘点 */
  inventoryCheckOrder: {
    updateRemark: '2414',
  },
  /**报损单 */
  inventoryReportLoss: {
    updateRemark: '2415',
  },
  /**报溢单 */
  inventoryReportOverFlow: {
    updateRemark: '2416',
  },
  /**调拨出库*/
  inventoryAllotOut: { updateRemark: '2417' },

  /**调拨入库*/
  inventoryAllotIn: { updateRemark: '2418' },
  /**成本调价 */
  inventoryGoodsPriceAdjustment: {
    updateRemark: '2421',
  },
  /**分仓库查询 */
  inventoryWarehouseQuery: {
    export: '2177',
    stock: '889',
    canSaleStock: '890',
    canDeliverStock: '2048',
  },
  /**库存查询 */
  inventoryQuery: {
    stock: '1015',
    bindSaleNum: '1016',
    bindDeliverNum: '1017',
  },
  /**其他入库单 */
  otherInWarehouse: {
    add: '2339',
    edit: '2340',
    delete: '2341',
    deleteDraft: '2342',
    detail: '2343',
    withdraw: '2344',
    updateRemark: '2420',
  },

  /**其他出库单 */
  otherOutWarehouse: {
    add: '2332',
    edit: '2333',
    delete: '2334',
    deleteDraft: '2335',
    detail: '2336',
    withdraw: '2337',
    updateRemark: '2419',
  },

  /** 利润表 */
  profitList: {
    // 导出
    export: '2396',
    // 明细账本导出
    exportDetail: '2397',
    // 明细账本查看
    detail: '2113',
  },

  /** 平台原始账单 */
  platformOriginalBill: {
    /** 查看 */
    access: '2361',
    /** 手动下载账单 */
    manualDownloadBill: '2362',
    /** 批量添加自定义备注 */
    batchAddRemark: '2363',
    /** 操作日志 */
    operationLog: '2365',
    /** 导入 */
    import: '2368',
    /** 导出 */
    export: '2366',
    /** 删除 */
    delete: '2387',
  },
  /** 进销存报表 */
  inventoryManagementReport: {
    /** 查看 */
    access: '2350',
    /** 导出 */
    export: '2351',
    /** 出入库明细 */
    detail: '2352',
  },
  /** 字段自定义 */
  fieldCustomSetting: {
    setting: '2346',
    log: '2347',
  },
  /** 分销价格设置 */
  distributionPrice: {
    /** 客户特殊价导出 */
    export: '2377',
  },

  /**价格取值优先级 */
  priorityOfPriceValue: {
    save: '2379',
  },
  /**订单销售统计 */
  orderSaleStatistics: {
    /** 导出 */
    export: '2401',
  },
  /**利润表项目费用关联 */
  incomeStatementAssociation: {
    /** 绑定 */
    bind: '2392',
    /** 移除 */
    remove: '2393',
    /** 批量移除 */
    batchRemove: '2395',
    /** 日志 */
    log: '2394',
  },
  /** 账单项目规则 */
  billsProcessingRules: {
    /** 编辑 */
    edit: '2389',
    /** 重新整理账单 */
    rearrange: '2390',
  },
  /** 分销控价 */
  distributionPriceControl: '712',
  /**仓库 */
  warehouseManagement: {
    /**修改分类 */
    editCategory: '2369',
  },
  /**库存设置 */
  systemConfiguration: {
    inventorySetting: '2033',
  },
  /** 销售目标管理 */
  salesTargetManagement: {
    add: '2450',
    edit: '2451',
    delete: '2454',
    /** 取消终止 */
    cancelTerminate: '2453',
    /** 终止 */
    terminate: '2452',
    /** 查看目标设置情况 */
    detail: '2455',
    /** 查看目标执行情况 */
    execution: '2456',
    export: '2457',
  },
  /** 平台订单对账及核销 */
  platformOrderSettlement: {
    /** 手工对账 */
    reconciliation: '2423',
    /** 手工核销 */
    fulfillment: '2424',
    /** 添加备注 */
    addRemark: '2425',
    /** 误差范围设置 */
    setRange: '2426',
    /** 对账规则设置 */
    setRules: '2427',
    /** 日志 */
    log: '2428',
    /** 导出 */
    export: '2429',
  },
  billReceiptPaymentStatistics: {
    export: '2459',
  },

  /** 云仓控制台 */
  cloudWarehouseConsole: {
    /** 查看 */
    access: '618',
    /** 新增云仓 */
    addWms: '838',
    /** 新增货主 */
    addOms: '837',
  },
  /** 供应商管理 */
  supplierMgmt: {
    /** 新增供应商 */
    add: '132',
    /** 邀请供应商 */
    inviteSupply: '133',
    /** 编辑 */
    edit: '134',
    /** 终止合作 */
    stopCooperation: '135',
    /** 审核 */
    cooperative: '136',
    /** 撤回 */
    recall: '137',
    /** 申请合作 */
    applyCooperation: '138',
    /** 停用供应商 */
    disable: '139',
    /** 启用供应商 */
    enable: '140',
    /** 邀请注册 */
    inviteRegistration: '2234',
    /** 删除供应商 */
    delete: '2240',
    /** 导出 */
    export: '2448',
  },
  /** 分销商管理 */
  distributorMgmt: {
    /** 新增分销商 */
    add: '123',
    /** 编辑分销商 */
    edit: '124',
    /** 终止合作 */
    stopCooperation: '125',
    /** 审核 */
    cooperative: '126',
    /** 撤回 */
    recall: '127',
    /** 申请合作 */
    applyCooperation: '128',
    /** 停用分销商 */
    disable: '129',
    /** 启用分销商 */
    enable: '130',
    /** 解冻授信 */
    unfreeze: '703',
    /** 冻结授信 */
    freeze: '704',
    /** 控制信用额度 */
    controlCredit: '705',
    /** 充值削减信用额度 */
    updateLineOfCredit: '2046',
    /** 邀请客户 */
    inviteDistributor: '2233',
    /** 删除分销商 */
    delete: '2239',
    /** 导出 */
    export: '2447',
  },
  /**运费成本模板 */
  fareCostTemplate: {
    /**导入运费成本模板 */
    import: '2441',
  },
  /**电子面单 */
  userLogistics: {
    addWaybill: '184',
  },
};
