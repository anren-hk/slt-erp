import { formatDateAndTime } from '@slt/base-utils';
import { enumToOptions, getDateTimeRangesMap } from '@slt/utils';

export const searchInitialValues = {
  /**日期类型 */
  timeType: 'platOrderCreateTime',
  /**包含标签 */
  tagType: 'includeTagList',
  /**包含旗帜 */
  flagType: 'includeSellerFlagList',
  /**店铺规格编码 */
  shopCodeType: 'platformSkuCodeList',
  /**店铺商品id */
  shopIdType: 'platformGoodsIdList',
  /**物流单号-全部 */
  logisticsNoFlag: 3,
  /**买家账号 */
  receiverInfoType: 'buyerNickList',
  /**买家留言&卖家备注-全部 */
  wordsFlag: 1,
  /**买家留言-全部 */
  buyerWordsFlag: 1,
  /**卖家备注-全部 */
  sellerWordsFlag: 1,
  /**系统备注-全部 */
  remarkFlag: 1,
  /**商品信息-包含任一规格编码 */
  skuCodeType: 'includeSkuCodeList',
  /**下单时间-默认90天 */
  platOrderCreateTime: getDateTimeRangesMap().last90Days,
  platOrderCreateTimeStart: formatDateAndTime(
    getDateTimeRangesMap().last90Days[0],
  ),
  platOrderCreateTimeEnd: formatDateAndTime(
    getDateTimeRangesMap().last90Days[1],
  ),
};

/**订单状态 */
export enum OrderStatus {
  /**待付款 */
  WaitPay = 1,
  /**待审核 */
  WaitAudit = 2,
  /**异常 */
  Exception = 3,
  /**发货中 */
  Delivering = 4,
  /**已发货 */
  Delivered = 5,
  /**已取消 */
  Cancel = 6,
  /**支付中 */
  ProcessingPayment = 7,
}

export const OrderStatusTextMap: Record<number, string> = {
  [OrderStatus.WaitPay]: '待付款',
  [OrderStatus.WaitAudit]: '待审核',
  [OrderStatus.ProcessingPayment]: '支付中',
  [OrderStatus.Exception]: '异常',
  [OrderStatus.Delivering]: '发货中',
  [OrderStatus.Delivered]: '已发货',
  [OrderStatus.Cancel]: '已取消',
};

/**订单状态标签颜色 */
export const OrderStatusColor: {
  [key in OrderStatus]: string;
} = {
  [OrderStatus.WaitPay]: 'volcano',
  [OrderStatus.WaitAudit]: 'purple',
  [OrderStatus.Exception]: 'orange',
  [OrderStatus.Delivering]: 'blue',
  [OrderStatus.Delivered]: 'success',
  [OrderStatus.Cancel]: 'error',
  [OrderStatus.ProcessingPayment]: 'gold',
};

export enum TabsType {
  /**SKU明细 */
  SkuInfo = '1',
  /**收货人信息 */
  ReceiverInfo = '2',
  /**操作日志 */
  OperateLog = '3',
  /**关联售后单 */
  AfterSaleBill = '4',
}

export const tabsTypeOptions = [
  {
    label: '商品明细',
    key: TabsType.SkuInfo,
  },
  {
    label: '收货人信息',
    key: TabsType.ReceiverInfo,
  },
  {
    label: '售后信息',
    key: TabsType.AfterSaleBill,
  },
  {
    label: '操作日志',
    key: TabsType.OperateLog,
  },
];

/**剩余发货时间 */
export enum DeadlineDeliveryFlag {
  '已超时' = 1,
  '快超时' = 2,
}

/**日期类型 */
export enum OrderManagementTimeType {
  '创建时间' = 'createTime',
  '下单时间' = 'platOrderCreateTime',
  '付款时间' = 'payTime',
  '审核时间' = 'confirmTime',
  '打印时间' = 'printTime',
  '发货时间' = 'deliveryTime',
  '截止发货时间' = 'deadlineDeliveryTime',
  '验货时间' = 'inspectionTime',
  '称重时间' = 'weightTime',
}

/**业务类型 */
export enum BusinessType {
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

/**异常
 * //TODO-部分
 */
export enum Exception {
  '部分付款' = 7,
  '不明确分销' = 8,
  '线上锁定' = 15,
}

/**旗帜颜色 */
export const flagColorOptions = [
  {
    key: 0,
    value: 'rgb(191, 191, 191)',
  },
  {
    key: 1,
    value: 'rgb(255, 77, 79)',
  },
  {
    key: 2,
    value: 'rgb(255, 236, 61)',
  },
  {
    key: 3,
    value: 'rgb(82, 196, 26)',
  },
  {
    key: 4,
    value: 'rgb(22, 119, 255)',
  },
  {
    key: 5,
    value: 'rgb(146, 84, 222)',
  },
  {
    key: 6,
    value: 'rgb(250, 173, 20)',
  },
  {
    key: 7,
    value: 'rgb(105, 177, 255)',
  },
  {
    key: 8,
    value: 'rgb(255, 173, 210)',
  },
  {
    key: 9,
    value: 'rgb(56, 158, 13)',
  },
  {
    key: 10,
    value: 'rgb(247, 89, 171)',
  },
];

/**配送方式 */
export enum DeliveryMethodEnum {
  '物流' = 1,
  '自提' = 2,
  '自送' = 3,
  '虚拟发货' = 4,
}
export const deliveryMethodOptions = enumToOptions(DeliveryMethodEnum);

/**拆分订单范围 */
export enum SplitRangeEnum {
  '选中的订单' = 1,
  '符合当前查询条件的' = 2,
}

/**订单处理-页面布局 */
export enum OrderLayoutEnum {
  /**左上下布局 */
  'LeftTopBottom' = 1,
  /**左右布局 */
  'LeftRight' = 2,
}

/**订单处理-商品显示样式 */
export enum OrderGoodsDisplayStyleEnum {
  /**商品图片 */
  'GoodsImg' = 1,
  /**商品图片+规格编码 */
  'GoodsImgSkuCode' = 2,
  /**规格编码 */
  'SkuCode' = 3,
}

/**重算策略 */
export const enum ReCalcStrategyEnum {
  '预处理策略' = 1,
  '智能分仓策略' = 2,
  '智能快递策略' = 3,
  '赠品策略' = 4,
}

export const reCalcStrategyData = [
  {
    label: '预处理策略',
    value: ReCalcStrategyEnum.预处理策略,
    authId: '2370',
  },
  {
    label: '智能分仓策略',
    value: ReCalcStrategyEnum.智能分仓策略,
    authId: '2371',
  },
  {
    label: '智能快递策略',
    value: ReCalcStrategyEnum.智能快递策略,
    authId: '2372',
  },
  {
    label: '赠品策略',
    value: ReCalcStrategyEnum.赠品策略,
    authId: '2373',
  },
];

/**订单状态 */
export const orderStatusOptions = [
  {
    label: '待付款',
    value: OrderStatus.WaitPay,
  },
  {
    label: '待审核',
    value: OrderStatus.WaitAudit,
  },
  {
    label: '支付中',
    value: OrderStatus.ProcessingPayment,
  },
  {
    label: '异常',
    value: OrderStatus.Exception,
  },
  {
    label: '发货中',
    value: OrderStatus.Delivering,
  },
  {
    label: '已发货',
    value: OrderStatus.Delivered,
  },
  {
    label: '已取消',
    value: OrderStatus.Cancel,
  },
];

/**同步线上发货状态 */
export const platformDeliveryStatusOptions = [
  {
    key: '无需同步发货',
    value: '1',
  },
  {
    key: '等待获取单号',
    value: '2',
  },
  {
    key: '获取单号失败',
    value: '3',
  },
  {
    key: '等待同步发货',
    value: '4',
  },
  {
    key: '同步发货成功',
    value: '5',
  },
  {
    key: '同步发货失败',
    value: '6',
  },
  {
    key: '手动已处理',
    value: '7',
  },
];

/**业务类型 */
export const businessTypeOptions = [
  {
    key: '普通订单',
    value: 1,
  },
  {
    key: '换货订单',
    value: 2,
  },
  {
    key: '补发订单',
    value: 3,
  },
  {
    key: '线下订单',
    value: 4,
  },
  {
    key: '普通订单,供销订单',
    value: 5,
  },
  {
    key: '普通订单,分销订单',
    value: 6,
  },
  {
    key: '普通订单,代销订单',
    value: 7,
  },
  {
    key: '换货订单,供销订单',
    value: 8,
  },
  {
    key: '换货订单,分销订单',
    value: 9,
  },
  {
    key: '换货订单,代销订单',
    value: 10,
  },
  {
    key: '补发订单,供销订单',
    value: 11,
  },
  {
    key: '补发订单,分销订单',
    value: 12,
  },
  {
    key: '补发订单,代销订单',
    value: 13,
  },
  {
    key: '线下订单,供销订单',
    value: 14,
  },
  {
    key: '线下订单,分销订单',
    value: 15,
  },
  {
    key: '线下订单,代销订单',
    value: 16,
  },
];

/**日期类型 */
export const dateTypeOptions = [
  {
    key: '下单时间',
    value: OrderManagementTimeType.下单时间,
  },
  {
    key: '创建时间',
    value: OrderManagementTimeType.创建时间,
  },
  {
    key: '付款时间',
    value: OrderManagementTimeType.付款时间,
  },
  {
    key: '审核时间',
    value: OrderManagementTimeType.审核时间,
  },
  {
    key: '打印时间',
    value: OrderManagementTimeType.打印时间,
  },
  {
    key: '发货时间',
    value: OrderManagementTimeType.发货时间,
  },
  {
    key: '截止发货时间',
    value: OrderManagementTimeType.截止发货时间,
  },
  {
    key: '验货时间',
    value: OrderManagementTimeType.验货时间,
  },
  {
    key: '称重时间',
    value: OrderManagementTimeType.称重时间,
  },
];

/**物流单号 */
export const logisticsNumberOptions = [
  {
    label: '全部',
    value: 3,
  },
  {
    label: '有单号',
    value: 1,
  },
  {
    label: '无单号',
    value: 2,
  },
];

/**收件人信息 */
export const receiverInfoOptions = [
  {
    key: '买家账号',
    value: 'buyerNickList',
  },
  {
    key: '手机号',
    value: 'receiveMobileList',
  },
  {
    key: '收货人',
    value: 'receiveNameList',
  },
  {
    key: '收货省',
    value: 'provinceList',
  },
  {
    key: '收货市',
    value: 'cityList',
  },
  {
    key: '收货区',
    value: 'areaList',
  },
];

/**买家留言&买家备注*/
export const messageRemarkOptions = [
  {
    label: '全部',
    value: 1,
  },
  {
    label: '无留言无备注',
    value: 2,
  },
  {
    label: '有留言或有备注',
    value: 3,
  },
];

/**买家留言*/
export const messageOptions = [
  {
    label: '全部',
    value: 1,
  },
  {
    label: '有留言',
    value: 2,
  },
  {
    label: '无留言',
    value: 3,
  },
];

/**卖家备注*/
export const remarkOptions = [
  {
    label: '全部',
    value: 1,
  },
  {
    label: '有备注',
    value: 2,
  },
  {
    label: '无备注',
    value: 3,
  },
];

/**旗帜 */
export const flagOptions = [
  {
    key: '包含旗帜',
    value: 'includeSellerFlagList',
  },
  {
    key: '排除旗帜',
    value: 'excludeSellerFlagList',
  },
];

/**标签 */
export const tagOptions = [
  {
    key: '包含标签',
    value: 'includeTagList',
  },
  {
    key: '排除标签',
    value: 'excludeTagList',
  },
];

/**规格编码 */
export const skuCodeOptions = [
  {
    key: '包含任一规格编码',
    value: 'includeSkuCodeList',
  },
  {
    key: '排除任一规格编码',
    value: 'excludeSkuCodeList',
  },
  {
    key: '包含全部规格编码',
    value: 'includeGreaterSkuCodeList',
  },
  {
    key: '仅包含指定规格编码',
    value: 'includeOnlySkuCodeList',
  },
];

export const shopeCodeOptions = [
  {
    key: '店铺规格编码',
    value: 'platformSkuCodeList',
  },
  {
    key: '店铺商品编码',
    value: 'platformGoodsCodeList',
  },
];

export const shopIdOptions = [
  {
    key: '店铺商品ID',
    value: 'platformGoodsIdList',
  },
  {
    key: '店铺规格ID',
    value: 'platformSkuIdList',
  },
];

/**达人信息 */
export const talentTypeOptions = [
  {
    key: '达人名称',
    value: 'talentNameList',
  },
  {
    key: '达人ID',
    value: 'talentIdList',
  },
];

/**称重状态 */
export const weighStatusOptions = [
  {
    label: '未称重',
    value: 0,
  },
  {
    label: '已称重',
    value: 1,
  },
];

/**打印状态 */
export const printStatusOptions = [
  {
    label: '未打印',
    value: 2,
  },
  {
    label: '已打印',
    value: 1,
  },
];

/**验货状态 */
export const inspectionStatusOptions = [
  {
    label: '未验货',
    value: 2,
  },
  {
    label: '已验货',
    value: 1,
  },
];

/**1:省;2:市;3:区 */
export const addressLevel = {
  provinceList: 1,
  cityList: 2,
  areaList: 3,
};

export const commonStyle = {
  display: 'inline-block',
  width: 'calc(50% - 8px)',
  marginBottom: 0,
};

export const lineNode = (
  <span
    style={{
      display: 'inline-block',
      width: '16px',
      lineHeight: '32px',
      textAlign: 'center',
    }}
  >
    ~
  </span>
);

export enum GenBillStatusType {
  '未生成' = 1,
  '已生成' = 2,
  '生成失败' = 3,
}

export const otherOptions = [
  {
    label: '合并订单',
    value: 'mergeQuery',
  },
  {
    label: '非合并订单',
    value: 'nonMergeQuery',
  },
  {
    label: '拆分订单',
    value: 'splitQuery',
  },
  {
    label: '非拆分订单',
    value: 'nonSplitQuery',
  },
  {
    label: '包含组合商品',
    value: 'containsBomQuery',
  },
  {
    label: '不包含组合商品',
    value: 'nonContainsBomQuery',
  },
  {
    label: '包含预售商品',
    value: 'containsPreSaleQuery',
  },
  {
    label: '不包含预售商品',
    value: 'nonContainsPreSaleQuery',
  },
  {
    label: '包含赠品',
    value: 'containsGiftQuery',
  },
  {
    label: '不包含赠品',
    value: 'nonContainsGiftQuery',
  },
];
