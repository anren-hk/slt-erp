/**
 * 商户类型
 * 1-供应商 2-客户
 */
export enum MerchantType {
  SUPPLIER = 1,
  DISTRIBUTOR = 2,
}

/**
 * 业务用途
 * 1-线上代发 2-线上分销 3-线下采购 4-机器人抓单 5-机器人推单
 */
export enum BusinessPurposeType {
  OnlineDistribution = 1,
  OnlinePurchase = 2,
  OfflinePurchase = 3,
  RobotCatch = 4,
  RobotPush = 5,
}

/**
 * true-是 false-否
 */
export enum BooleanEnum {
  '是' = 'true',
  '否' = 'false',
}

/**
 * 1-是 0-否
 */
export enum BooleanNumberEnum {
  '是' = 1,
  '否' = 0,
}

/**
 * 启用状态 - 1
 * true-启用 false-停用
 */
export enum EnableBooleanEnum {
  '已开启' = 'true',
  '未开启' = 'false',
}

/**
 * 启用状态 - 2
 * 1-启用 0-停用
 */
export enum EnableNumberEnum {
  '启用' = 1,
  '停用' = 0,
}

/** 是否关联云仓 */
export enum CloudWarehouseEnum {
  '否' = 0,
  '是' = 1,
}

/** 是否关联货主 */
export enum OwnerWarehouseEnum {
  '否' = 0,
  '是' = 1,
}
/***推送云仓状态 */
export enum PushCloudWarehouseStatus {
  '未推送' = 0,
  '已推送' = 1,
  '推送中' = 2,
  '推送失败' = 3,
}

/** 枚举：有 | 无 */
export enum HaveOrNotEnum {
  '有' = 1,
  '无' = 0,
}

/**
 * 资源类型
 * resource-extra-type
 * 1-菜单 2-页面 3-按钮 4-下钻页面
 */
export enum ResourceType {
  Menu = 1,
  Page = 2,
  Button = 3,
  DrillPage = 4,
}

/**
 * 资料同步
 * 0:表示不同步，1:表示同步
 */
export enum DataSyncStatus {
  NotSync = 0,
  Sync = 1,
}

/**
 * 资料图片类型
 * 801:主图，802:主视频，803:附图，804:素材图，805:版权图，806:详情图
 */
export enum DataImageType {
  MainImage = '801',
  MainVideo = '802',
  SubImage = '803',
  MaterialImage = '804',
  CopyrightImage = '805',
  DetailImage = '806',
}

/**
 * 资料图片类型---Number
 * 801:主图，802:主视频，803:附图，804:素材图，805:版权图，806:详情图
 */
export enum DataImageNumberType {
  MainImage = 801,
  MainVideo = 802,
  SubImage = 803,
  MaterialImage = 804,
  CopyrightImage = 805,
  DetailImage = 806,
}

/**
 * 分销级别
 * L1:1级分销价，L2:2级分销价，L3:3级分销价，L4:4级分销价，L5:5级分销价
 */
export enum DistributionLevel {
  L1 = 'L1',
  L2 = 'L2',
  L3 = 'L3',
  L4 = 'L4',
  L5 = 'L5',
}
/**
 * 折扣等级
 */
export enum DistributorLevelEnum {
  '1级' = 1,
  '2级' = 2,
  '3级' = 3,
  '4级' = 4,
  '5级' = 5,
}

/** 客户类型 */
export enum CustomerType {
  '零售' = 1,
  '批发' = 2,
  '分销' = 3,
}

/**
 * 分销合作状态
 * 1-未合作 2-待授权 3-待审核 4-已合作
 */
export enum CooperativeStatusEnum {
  '未合作' = 1,
  '待授权' = 2,
  '待审核' = 3,
  '已合作' = 4,
}

/**
 * 供应商业务用途
 * 1-线上分销 3-线下采购 5-机器人推单
 */
export enum SupplierBusinessPurposeEnum {
  '线上分销' = '1',
  '线下采购' = '3',
}

/**
 * 供应商类型TODO:yifeng确认枚举值
 *
 */
export enum SupplierBusinessTypeEnum {
  '普通供应商' = '1',
  '印刷厂' = '2',
}

/**
 * 印刷厂启用状态
 *
 */
export enum PublisherManagementStatus {
  '启用' = 1,
  '停用' = 0,
}

/**  授信可用状 */
export enum CreditStatus {
  '冻结授信' = 1,
  '解冻授信' = 2,
}

/** 结算周期的结算规则 */
export enum SettlementRule {
  '按周期还款' = 1,
  '按固定日期还款' = 2,
}
/**
 * 客户业务用途
 * 1-线上分销 4-机器人收单
 */
export enum DistributorBusinessPurposeEnum {
  '线上分销' = '1',
}

/** 租户来源类型(客户、供应商) */
export enum MerchantSourceTypeEnum {
  '手动创建' = 1,
  '选品市场' = 2,
  /** 仅为供应商数据来源 */
  '供应商邀请' = 3,
  /** 仅为客户数据来源 */
  '客户邀请' = 4,
  '主动邀请' = 5,
  /** 仅为客户数据来源 */
  '店铺创建' = 6,
  /** 仅为供应商数据来源 */
  '物流创建' = 7,
  '导入创建' = 8,
}

/**
 * 用户类型
 */
export enum UserType {
  '供应商' = 1,
  /** 分销商 */
  '客户' = 2,
  '两者皆是' = 3,
  '运营平台' = 4,
  '印刷厂' = 5,
}

/**
 * 发送验证码场景
 */
export enum SmsCodeSceneType {
  '注册' = 1,
  '登录' = 2,
  '忘记密码' = 3,
  '修改手机号' = 4,
  '解冻密码' = 5,
  '后台重置租户密码' = 6,
  '解绑店铺' = 7,
  '印刷厂注册' = 8,
  '数据导出' = 9, //订单处理-导出订单
  '修改支付密码' = 10,
  '找回支付密码' = 11,
}

/**
 * 创建来源
 * 1-客户手工创建、2-客户导入创建、3-后台手工创建、4-后台导入创建、5-工具同步创建
 */
export enum CreateWayEnum {
  '客户手工创建' = 1,
  '客户导入创建' = 2,
  '后台手工创建' = 3,
  '后台导入创建' = 4,
  '工具同步创建' = 5,
}

/**
 * 奇门对接配置类型
 */
export enum QimenConfigTypeEnum {
  WMS = '1',
  OMS = '2',
}

/**
 * 对接状态
 * 0-待确认 1-已确认 2-已上线 3-已取消
 */
export enum QimenDockingStatusEnum {
  '待确认' = 0,
  '待上线' = 1,
  '已上线' = 2,
  '已取消' = 3,
}
export enum QimenDockingOmsStatusEnum {
  '待上线' = 0,
  '已上线' = 2,
}
export enum QimenDockingWmsStatusEnum {
  '待确认' = 0,
  '已确认' = 1,
  '已上线' = 2,
}

/**
 * 云仓对接状态
 * 0-待确认 1-已确认 2-已上线 3-已取消
 */
export enum QimenDockingCloudStatusEnum {
  '待上线' = 1,
  '已上线' = 2,
  '已取消' = 3,
}

export enum DeliveryType {
  '物流' = 1,
  '自提' = 2,
  '自送' = 3,
  '虚拟发货' = 4,
}

/**
 * 业务类型
 */
export enum CreateBusinessType {
  '普通' = 1,
  '分销' = 2,
  '供销' = 3,
  '代销' = 4,
}

/**
 * 售后单类型
 */
export enum AfterSalesBusinessType {
  '退货' = 1,
  '换货' = 2,
  '补发' = 3,
  '退款' = 4,
  '拒收退货' = 6,
}
/***售后单明细售后类型 */
export enum AfterSalesDetailBusinessType {
  '退货' = 1,
  '换货' = 2,
  '补发' = 3,
  '退款' = 4,
}
export enum AfterSalesBusinessTypeView {
  '退货退款' = 1,
  '换货' = 2,
  '补发' = 3,
  '仅退款' = 4,
  '拒收退货' = 6,
}

/**供应商售后状态 * */
export enum SupplierAfterSaleStatusEnum {
  待审核 = 1,
  已审核 = 2,
  已取消 = 3,
}

/** 售后供应商退款状态 */
export enum SupplierRefundStatusEnum {
  无需退款 = 1,
  未同意退款 = 2,
  已退款 = 3,
  已同意退款待支付 = 4,
}

/**
 * 铺货资料详情的关联商品类型
 */
export enum DistributionGoodsUnionType {
  商品信息 = 1,
  分销商品 = 2,
  自有组合 = 3,
  分销组合 = 4,
}

/**
 * 组合商品类型
 * 1-普通 2-组合
 */
export enum GoodsCombineType {
  '普通' = 1,
  '组合' = 2,
}

/** 商品信息统计维度 */
export enum GoodsInfoStatisticsDimension {
  'SPU' = 1,
  'SKU' = 2,
}

/**
 * 分销商品类型
 */
export enum DistributionTypeEnum {
  /** 自有商品 */
  Owned = 1,
  /** 分销商品 */
  Distribution = 2,
}

/**
 * 单据类型
 * @see http://zentao.shuliantong.cn/story-view-218.html
 */
export enum BillTypeEnum {
  '采购订单' = 'CGD2700',
  '采购入库单' = 'CG1000',
  '采购退货单' = 'CT2000',
  '采购换货单' = 'CH3000',
  '销售出库单' = 'XS4000',
  '销售退货单' = 'XT5000',
  '销售换货单' = 'XH6000',
  '库存调价单' = 'TJ8000',
  '组装拆卸单' = 'ZC9000',
  '其他出库单' = 'QTC10000',
  '其他入库单' = 'QTR11000',
  '报损单' = 'BS12000',
  '报溢单' = 'BY13000',
  '调拨入库单' = 'DR28000',
  '调拨出库单' = 'DC7000',
  '费用单' = 'FY14000',
  '其他收入单' = 'QTSR20000',
  '收款单' = 'SK16000',
  '付款单' = 'FK17000',
  '预收款单' = 'YS18000',
  '预付款单' = 'YF19000',
  '信用额度变更单' = 'SX21000',
  '盘点单' = 'PD20000',
  '期初预收单' = 'QCYUS23000',
  '期初预付单' = 'QCYUF25000',
  '期初应收单' = 'QCYINGS22000',
  '期初应付单' = 'QCYINGF24000',
  '销售订单' = 'XD26000',
  '印刷申请单' = 'YSSQ29000',
  '印刷通知单' = 'YSTZ30000',
  '调账单' = 'TZ31000',
}

/**
 * 单据业务类型
 * 单据下面可能有多种业务
 * @see http://zentao.shuliantong.cn/story-view-218.html
 */
export enum BillBusinessType {
  /** 印刷协同——采购入库单 */
  入库印刷协同 = '14001',
  /** 印刷协同——销售出库单 */
  出库印刷协同 = '14002',
  /** 印刷单——申请单 */
  印刷申请单 = '14003',
  /** 印刷单——通知单 */
  印刷通知单 = '14004',
  /***采购订单 */
  采购订单 = '37',
  /** 采购入库单-线下采购 */
  采购入库单采购 = '1',

  /** 采购退货单-线下采购 */
  采购退货单采购 = '2',

  /** 采购换货单-采购业务 */
  采购换货单采购 = '3',

  /** 销售出库单-网店直营业务 */
  销售出库单网店直营 = '4',
  /** 销售出库单-网店售后业务 */
  销售出库单网店售后 = '5',
  /** 销售出库单-线下业务 */
  销售出库单线下 = '6',
  /** 销售出库单-供销业务 */
  销售出库单供销 = '7',
  /** 销售出库单-分销业务 */
  销售出库单分销 = '8',
  /** 销售出库单-代销业务 */
  销售出库单代销 = '9',

  /** 销售退货单-直营退货业务 */
  销售退货单直营退货 = '1000',
  /** 销售退货单-供销退货业务 */
  销售退货单供销退货 = '1100',
  /** 销售退货单-分销退货业务 */
  销售退货单分销退货 = '1200',
  /** 销售退货单-代销退货业务 */
  销售退货单代销退货 = '1300',
  /** 销售退货单-线下退货业务 */
  销售退货单线下退货 = '1400',

  /** 销售换货单-线下业务 */
  销售换货单线下 = '13',

  /** 调拨单-出库业务 */
  调拨单出库 = '14',
  /** 调拨单-入库业务 */
  调拨单入库 = '15',

  /** 库存调价单-库存调价业务 */
  库存调价单库存调价 = '16',

  /** 组装拆卸单-组装拆卸业务 */
  组装拆卸单组装拆卸 = '17',

  /** 其他出库单-其他出库业务 */
  其他出库单其他出库 = '18',

  /** 其他入库单-其他入库业务 */
  其他入库单其他入库 = '19',

  /** 报损单-报损业务 */
  报损单报损 = '20',

  /** 报溢单-报溢业务 */
  报溢单报溢 = '21',

  /** 费用单-往来费用业务 */
  费用单往来费用 = '22',
  /** 费用单-现金费用业务 */
  费用单现金费用 = '23',

  /** 其他收入单-往来收入业务 */
  其他收入单往来收入 = '24',
  /** 其他收入单-管理费用业务 */
  其他收入单管理费用 = '25',
  /** 其他收入单-现金收入业务 */
  其他收入单现金收入 = '260',

  /** 收款单-收款业务 */
  收款单收款 = '26',

  /** 付款单-付款业务 */
  付款单付款 = '27',

  /** 预收款单-预收款业务 */
  预收款单预收款 = '28',

  /** 预付款单-预付款业务 */
  预付款单预付款 = '29',

  /** 盘点单-库存盘点业务 */
  盘点单库存盘点 = '30',

  /** 客户管理-充值信用额度 */
  信用额度充值 = '31',

  /**  客户管理-削减信用额度 */
  信用额度削减 = '32',

  /** 期初-期初业务 */
  期初 = '-1',
  /** 调账单 */
  应收调账 = '15001',
  /** 调账单 */
  应付调账 = '15002',
  期初应付 = '35',
  期初应收 = '33',
  期初预付 = '36',
  期初预收 = '34',
}

/**
 * 单据来源类型
 * 不同单据类型下面可能有多种单据来源
 */
export enum BillSourceType {
  手动创建 = 1,
  订单生成 = 2,
  售后生成 = 3,
  奇门推送 = 4,
  印刷生成 = 5,
  印刷申请单生成采购入库单 = 6,
  盘点生成 = 7,
  协同创建 = 8,
  售后创建 = 9,
  物流对账结算创建 = 10,
}

/**
 * 平台类型枚举
 * 1：线下，2：奇门，3：淘宝，4：天猫，5：京东，6：拼多多，7：抖音，8：快手，9：有赞，10：小红书，11：快团团，12：微信视频号, 13：孔夫子
 */
export enum PlatformTypeEnum {
  '线下' = 1,
  '奇门' = 2,
  '淘宝' = 3,
  '天猫' = 4,
  '京东' = 5,
  '拼多多' = 6,
  '抖音' = 7,
  '快手' = 8,
  '有赞' = 9,
  '小红书' = 10,
  '快团团' = 11,
  /**
   * @attention 视频号小店就是微信小店
   **/
  '视频号小店' = 12,
  '孔夫子' = 13,
  '淘工厂' = 14,
  '抖音供销' = 15,
  '微店' = 16,
  '百度优选' = 17,
}

/*** 1: 平台下载 101:手工下单 102:手工复制 103:手工导入 104:分销推送 105:售后创建 106:奇门推送 107:open同步 108:企微机器人 */
export enum OrderSourceTypeEnum {
  '平台下载' = 1,
  '手工下单' = 101,
  '手工复制' = 102,
  '手工导入' = 103,
  '分销推送' = 104,
  '售后创建' = 105,
  '奇门推送' = 106,
  'open同步' = 107,
  '企微机器人' = 108,
}

/** bill单据状态 */
export enum CommonBillStatusType {
  '草稿' = 1,
  '已确认' = 2,
}

/** 财务单据状态 */
export enum FinanceBillStatusType {
  '草稿' = 1,
  '已确认' = 2,
  '暂存' = 3,
  '已提交' = 4,
}

/** 对账单单据状态 */
export enum StatementBillStatusType {
  '待核实' = 1,
  '结算中' = 2,
  '已完成' = 3,
}

/** 接入云仓的bill的单据状态 */
export enum DockingCloudWHBillStatusType {
  '草稿' = 1,
  '已确认' = 2,
  '待云仓处理' = 4,
  '已取消' = 3,
}

/**单据状态对应的Tag颜色 */
export enum TagColor {
  'orange' = 1,
  'blue' = 2,
  'red' = 3,
  'cyan' = 4,
}

/** 单据协同状态 */
export enum SynergyStatusType {
  '待审核' = 1,
  '审核通过' = 2,
  '审核不通过' = 3,
}

/** 单据来源 */
export enum BillOriginType {
  '手工创建' = 1,
  // '销售订单生成' = 2,
  '协同创建' = 8,
  '售后创建' = 9,
  '物流对账生成' = 10,
  '对账创建' = 11,
  '平台账单归集创建' = 13,
}

/**订单类型 */
export enum OrderBillBusinessType {
  '普通订单' = 1,
  '换货订单' = 2,
  '补发订单' = 3,
  '线下订单' = 4,
  '普通订单供销订单' = 5,
  '普通订单分销订单' = 6,
  '普通订单代销订单' = 7,
  '换货订单供销订单' = 8,
  '换货订单分销订单' = 9,
  '换货订单代销订单' = 10,
  '补发订单供销订单' = 11,
  '补发订单分销订单' = 12,
  '补发订单代销订单' = 13,
  '线下订单供销订单' = 14,
  '线下订单分销订单' = 15,
  '线下订单代销订单' = 16,
}
export enum OrderBillBusinessTypeView {
  '普通订单' = 1,
  '换货订单' = 2,
  '补发订单' = 3,
  '线下订单' = 4,
  '普通订单，供销订单' = 5,
  '普通订单，分销订单' = 6,
  '普通订单，代销订单' = 7,
  '换货订单，供销订单' = 8,
  '换货订单，分销订单' = 9,
  '换货订单，代销订单' = 10,
  '补发订单，供销订单' = 11,
  '补发订单，分销订单' = 12,
  '补发订单，代销订单' = 13,
  '线下订单，供销订单' = 14,
  '线下订单，分销订单' = 15,
  '线下订单，代销订单' = 16,
}
export const OrderBillBusinessMapping: {
  [key in CreateBusinessType]: OrderBillBusinessType[];
} = {
  [CreateBusinessType.普通]: [
    OrderBillBusinessType.普通订单,
    OrderBillBusinessType.换货订单,
    OrderBillBusinessType.补发订单,
    OrderBillBusinessType.线下订单,
  ],
  [CreateBusinessType.分销]: [
    OrderBillBusinessType.普通订单分销订单,
    OrderBillBusinessType.换货订单分销订单,
    OrderBillBusinessType.补发订单分销订单,
    OrderBillBusinessType.线下订单分销订单,
  ],
  [CreateBusinessType.供销]: [
    OrderBillBusinessType.普通订单供销订单,
    OrderBillBusinessType.换货订单供销订单,
    OrderBillBusinessType.补发订单供销订单,
    OrderBillBusinessType.线下订单供销订单,
  ],
  [CreateBusinessType.代销]: [
    OrderBillBusinessType.普通订单代销订单,
    OrderBillBusinessType.换货订单代销订单,
    OrderBillBusinessType.补发订单代销订单,
    OrderBillBusinessType.线下订单代销订单,
  ],
};

// 反向映射
export const ReverseOrderBillBusinessMapping: {
  [key in OrderBillBusinessType]: CreateBusinessType;
} = Object.entries(OrderBillBusinessMapping).reduce(
  (acc, [createBusinessType, orderTypes]) => {
    orderTypes.forEach((orderType) => {
      acc[orderType] = parseInt(createBusinessType);
    });
    return acc;
  },
  {} as { [key in OrderBillBusinessType]: CreateBusinessType },
);

/** 需求反馈来源 */
export enum DemandFeedbackOrigin {
  '用户首页反馈' = 1,
  '后台手动创建' = 2,
}

/** 日志来源 */
export enum SystemLogType {
  'ERP' = 1,
  'BACKEND' = 2,
  'OTHER' = 3,
}

/** 日志操作端 */
export enum OperateTerminalType {
  PC = 1,
}

/** 联系类型 */
export enum ContactInfoType {
  '技术服务' = 'TechnicalServices',
  '商务合作' = 'BusinessCooperation',
}

export enum TimeoutPeriodOptions {
  '已超时' = 1,
  '2小时' = 2,
  '4小时' = 3,
  '6小时' = 4,
  '8小时' = 5,
  '10小时' = 6,
  '12小时' = 7,
  '24小时' = 8,
  '48小时' = 9,
}

/**商品状态 */
export enum EnableGoodsEnum {
  '启用' = 1,
  '停用' = 0,
}

/** 提示音 */
export enum PromptToneEnum {
  '失败' = 1,
  '叮叮' = 2,
  '通过' = 3,
  '扫描商品' = 4,
}

/** 素材包关联枚举 */
export enum ResourceAssociateEnum {
  '商品' = 1,
  '平台铺货资料' = 2,
}

/***创建来源 */
export enum BillCreateTypeEnum {
  '手动创建' = 1,
  '销售订单生成出库单' = 2,
  '售后单生成退货单' = 3,
  '奇门推送' = 4,
  '印刷申请单生成采购入库单' = 6,
}

/** 商品信息与平台铺货资料自动同步配置字段 */
export enum GoodsInfoSyncConfigField {
  '选品市场分类' = 'syncMarketCategory',
  '商品编码' = 'syncGoodsNo',
  '商品名称' = 'syncGoodsName',
  '关联素材包' = 'syncMaterialPackage',
  '宝贝链接抓图' = 'syncItemListing',
  '主图' = 'syncGoodsMainImage',
  '详情图' = 'syncGoodsDetailImage',
  '规格图' = 'syncSpecImage',
  '规格名称' = 'syncGoodsSkuName',
}

/** 新增/编辑平台铺货资料自动同步配置字段 */
export const DistributionInformationConfigField = {
  ...GoodsInfoSyncConfigField,
  标准售价: 'syncStandPrice',
  基础分销价: 'syncBasicPrice',
  最低售价: 'syncLowerPrice',
  '1-5级分销价': 'syncGradeBasicPrice',
  重量: 'syncGoodsWeight',
} as const;

/** 商品信息字段自动同步类型 */
export enum GoodsInfoSyncConfigType {
  /** 平台铺货资料自动同步商品信息 */
  商品 = 1,
  /** 商品信息自动同步平台铺货资料 */
  平台铺货资料 = 2,
}

export enum SupplierType {
  普通供应商 = 0,
  物流商 = 1,
  全部 = 2,
}

/** 印刷厂类型供应商 */
export enum TenantQueryNamePrintingType {
  普通供应商 = 1,
  出版社 = 2,
  印刷厂 = 3,
}

/** 收付款单checkType */
export enum ReceiveAndPaymentBillCheckType {
  '编辑' = 1,
  '删除' = 2,
  '按单结算' = 3,
}

/** 单据操作前校验type */
export enum ReceiptCheckType {
  '编辑' = 1,
  '删除' = 2,
}

/** 导出结果 */
export enum ExportResultEnum {
  '等待导出' = 0,
  '正在导出' = 1,
  '导出成功' = 2,
  '导出失败' = 3,
}

export enum BasicOrderStatus {
  '待付款' = 1,
  '待审核' = 2,
  '异常' = 3,
  '发货中' = 4,
  '已发货' = 5,
  '已取消' = 6,
}

/** 仓库收件寄件信息类型 */
export enum WarehouseContactType {
  /** 寄件 */
  SEND = 1,
  /** 收件 */
  COLLECTION = 2,
}

/**任务中心模块枚举 */
export enum TaskManagementModule {
  商品信息 = 1,
  店铺商品管理 = 2,
  收款单 = 3,
  付款单 = 4,
  客户对账 = 5,
  供应商对账 = 6,
  客户对账单 = 7,
  供应商对账单 = 8,
  平台原始账单 = 9,
  费用单 = 10,
  账单处理规则 = 11,
  采购订单 = 12,
}

/***
 * 异步任务中心具体任务枚举
 * 前端接入异步任务中心时，需要根据此枚举进行前后端交互
 * @see https://app.apifox.com/project/5415028
 */

export enum TaskManagementType {
  同步店铺商品图片 = 1,
  按时间下载店铺商品 = 2,
  按链接下载店铺商品 = 3,
  按商品ID下载店铺商品 = 4,
  按时间下载并生成本地商品 = 5,
  按链接下载并生成本地商品 = 6,
  按商品ID下载并生成本地商品 = 7,
  收款单保存 = 8,
  收款单审核 = 9,
  收款单删除 = 10,
  收款单按单结算 = 11,
  付款单保存 = 12,
  付款单审核 = 13,
  付款单删除 = 14,
  付款单按单结算 = 15,
  创建客户对账单 = 16,
  在客户对账发起收款 = 17,
  创建供应商对账单 = 18,
  在供应商对账发起付款 = 19,
  在客户对账单列表发起收款 = 20,
  在客户对账单详情发起收款 = 21,
  在供应商对账单列表发起付款 = 22,
  在供应商对账单详情发起付款 = 23,
  按时间下载支付宝账单 = 24,
  按时间下载京东账单 = 25,
  按时间下载拼多多账单 = 26,
  按时间下载抖音账单 = 27,
  按时间下载快手账单 = 28,
  按时间下载微信小店账单 = 29,
  /** 平台原始账单 删除账单 */
  账单删除 = 30,
  费用单保存 = 31,
  费用单删除 = 32,
  重新整理账单 = 33,
  采购订单推送云仓 = 34,
  手动抓取Erp商品 = 35,
  收款单修改 = 36,
  付款单修改 = 37,
}

/**异步任务状态枚举 */
export enum TaskModuleExecStatus {
  '进行中' = 1,
  '已完成' = 2,
  '执行失败' = 3,
}

/***导入类型 */
export enum ImportFileTypeEnum {
  导入新增 = 1,
  导入修改 = 2,
  导入图片URL = 3,
  抓取图片URL = 4,
}

/**
 * 字段自定义业务类型
 */
export enum FieldCustomBusinessType {
  /** 商品和组合品共用一套配置 */
  商品 = 1,
}

export enum FieldCustomFieldType {
  // 最多支持 100 字
  文本 = 1,
  // 4 位小数
  数值 = 2,
  // 选择年月日
  日期 = 3,
}

//日志细分模块枚举
export enum LogSubdivisionModuleEnum {
  固定成本价新增 = 10154,
  固定成本价修改 = 10155,
}

/**
 * 铺货资料图片类型
 * @description 用于自动修复图片
 */
export enum GoodsStoreImageType {
  '主图' = 1,
  '规格图' = 2,
  '详情图' = 3,
  '白底图' = 4,
  '轮播图' = 5,
  '透明素材图' = 6,
  /** 3:4主图 */
  '主图34' = 7,
  '版权图' = 8,
  '附图' = 9,
  'SKU搜索主图' = 10,
}

/** 顶部滚动消息业务类型 */
export enum RollMessageType {
  '店铺认证过期' = 1,
  '超期应收' = 2,
  '超期冻结' = 3,
}

/** 费用项目创建来源 */
export enum CostItemCreationSource {
  '系统预置' = 1,
  '手工创建' = 2,
  '按账单项目生成' = 3,
}

export enum PersonSexEnum {
  '男' = 1,
  '女' = 2,
}

/** 常用日期时间范围 */
export enum DateTimeRangeType {
  Today = 'today',
  Yesterday = 'yesterday',
  CurrentDay = 'currentDay',
  ThisWeek = 'thisWeek',
  Last3Days = 'last3Days',
  Last7Days = 'last7Days',
  ThisMonth = 'thisMonth',
  Last30Days = 'last30Days',
  LastMonth = 'lastMonth',
  Last90Days = 'last90Days',
}

/** 操作指引类型 文档链接*/
export enum OperationGuideType {
  /**库存 */
  '库存盘点' = 'https://yuntikeji.feishu.cn/wiki/BOC7wNGAUif7llkQYNUcgbumnbb',
  '报损单' = 'https://yuntikeji.feishu.cn/wiki/Hsycwr4bMigbpukh5MPcS1h3n6b',
  '报溢单' = 'https://yuntikeji.feishu.cn/wiki/YyMmwFQTfikfKlkUBLfcTIRhndb',
  '其他出库单' = 'https://yuntikeji.feishu.cn/wiki/HWIew9KDKinAv8ksDLycoySvnNg',
  '其他入库单' = 'https://yuntikeji.feishu.cn/wiki/OG7KwX6i9ixlDPk187icsBcjnzf',
  '调拨出库单' = 'https://yuntikeji.feishu.cn/wiki/PO6Ow6jg7imKmWkI2C6cvhVNnwb',
  '调拨入库单' = 'https://yuntikeji.feishu.cn/wiki/SSGswdz3aimEZpkEHgwcdtbnnqg',
  '库存调价单' = 'https://yuntikeji.feishu.cn/wiki/BqxEwkQYlilYsCkai5gciPMzngd',
  '库存查询' = 'https://yuntikeji.feishu.cn/wiki/E5yFwZkXQiYVkfktXNpc3koBnIb',
  '分仓库存查询' = 'https://yuntikeji.feishu.cn/wiki/HiNOwG6ugiwwAZkumGjcuPphnkd',
  '库存同步' = 'https://yuntikeji.feishu.cn/wiki/ZfSowC8ZUiOM84kZ4H4cnBGIn7F',
  '库存同步规则' = 'https://yuntikeji.feishu.cn/wiki/W4MzwmwiAiTQj1kbfFVcEK9Xnvd',
  '库存查询常见问题' = 'https://yuntikeji.feishu.cn/wiki/CqlpwEmvGicj2fkCHiecez9Gncb',
  /**采购 */
  '采购订单' = 'https://yuntikeji.feishu.cn/wiki/V2HWwh2HpiE8F9kDuoccou4gnXd',
  '采购入库单' = 'https://yuntikeji.feishu.cn/wiki/BqzIw3eCvijb2pkwsuIcpGpynGg',
  '采购退货单' = 'https://yuntikeji.feishu.cn/wiki/BmqZwwB1IiGN7pkeMuxcBagpnEh',

  /**订单 */
  '订单同步常见问题' = 'https://yuntikeji.feishu.cn/wiki/W7oDwiuecimyX2ki2cacVVzknJf',
  '订单审核常见问题' = 'https://yuntikeji.feishu.cn/wiki/X7mRwcolAiYwm4kXX5CcQqpLnTg',
  '订单取号常见问题' = 'https://yuntikeji.feishu.cn/wiki/KZQwwhe4iiw0WMkNZH5cz2K1nDd',
  '订单发货常见问题' = 'https://yuntikeji.feishu.cn/wiki/JP3kwTgT0iywvbkeUHTcOp5sns8',
  '售后单审核常见问题' = 'https://yuntikeji.feishu.cn/wiki/VKtvwEZ5Zi2ysUkz5i4cVgfpnQg',
  '确认收货常见问题' = 'https://yuntikeji.feishu.cn/wiki/BzT1wLtMDiHhJ6ktBrOcItIwnAX',
  '同步订单' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-BOjsdDPemo7UfsxuSIecRp2bnfh',
  '未对应商品绑定' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-A9xdd4yroom2JTx3oT9crtA2nke',
  '订单审核' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-Pav9dYQ0IoewjwxDCF7cCRV9n7f',
  '转异常' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-MgxCdfzceoBXihxCKwMcsOyhnUe',
  '合并/拆分' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-BJ6zdiu1SoQbSFxgBShcU0mHn1N',
  '换商品' = 'https://yuntikeji.feishu.cn/wiki/RlCNwX2ovi8a59kM228c5LQOn8J#share-BUQid2FRKohkKhxoPkxc8LJQndx',
  '电子面单取号(物流单号)' = 'https://yuntikeji.feishu.cn/wiki/HQ7Kwxm20iFfABkvuBUch3bcnLd#share-H2ccd2qUCoginexawVEcfxuGnQc',
  '手工发货' = 'https://yuntikeji.feishu.cn/wiki/HQ7Kwxm20iFfABkvuBUch3bcnLd#share-EoX3dXoIsonLOrxiaTDcB6w9n1e',
  '确认收货' = 'https://yuntikeji.feishu.cn/wiki/G9sWw26DFi35OPkKeGOcvIOInlg#share-TNqGdZf1BoI4Pbx0dsNcEZs2n2b',
  '售后单审核' = 'https://yuntikeji.feishu.cn/wiki/G9sWw26DFi35OPkKeGOcvIOInlg#share-SF7NdjbiqoIhtWxZWhKcmuimnOh',

  /**商品 */
  '商品信息' = 'https://yuntikeji.feishu.cn/wiki/AqNjw34Dzih1AUk3nqfcBaNWnMd?from=from_copylink',
  '组合商品' = 'https://yuntikeji.feishu.cn/wiki/B2rZwqC6kif6EKkP0EmcRSyhntd?from=from_copylink',
  '分销商品管理' = 'https://yuntikeji.feishu.cn/wiki/H3jRwF1EKiSAP9kw4JrcrFEvnbh',
  '分销结算价设置' = 'https://yuntikeji.feishu.cn/wiki/KPA5wFRsQio5kKkpKPXc4koenFh?from=from_copylink',
  '平台铺货资料' = 'https://yuntikeji.feishu.cn/wiki/QmpCwtdZti9W1HkW5jTcsWSZn7c?from=from_copylink',
  '自有/分销商品铺货流程' = 'https://yuntikeji.feishu.cn/wiki/AVSrwxmcmiIvM6kwvkDcUbXinwg',
  '铺货设置' = 'https://yuntikeji.feishu.cn/wiki/KGiHw9QYri4vCzksqLCcwrl2nOg?from=from_copylink',
  '搭建选品中心' = 'https://yuntikeji.feishu.cn/wiki/PBCEw6w0xib0qIkPywkc9ucynwb',
  '店铺商品管理' = 'https://yuntikeji.feishu.cn/wiki/QVBywzlJ4iVyxWkiYdBczFhdncf?from=from_copylink',
  '商品控价' = 'https://yuntikeji.feishu.cn/wiki/IkgYw0LBMifUD2kzU5jc9KmgnMb?from=from_copylink',
  '商品素材管理' = 'https://yuntikeji.feishu.cn/wiki/Lm7nwSrIpi6CWAkIodJcmrEonRg',
}

/** 指引有关图片 */
export enum OperationGuideImageUrl {
  '常用操作文档' = 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_506_144_4b7a6fe6be71-4c3f-b33e-59d5a817e4f9.png',
  '常用问题答疑' = 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_506_144_3e377968a496-4040-9354-0c2eaec5b63a.png',
  '商品关系图' = 'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/30021_506_714_bf3672198c32-4ebd-8cfb-a74cd5ee21a8.png',
}

/** 抓取商品方式*/
export enum CaptureProductTypeEnum {
  '自动抓取' = 1,
  '手动抓取' = 2,
}
