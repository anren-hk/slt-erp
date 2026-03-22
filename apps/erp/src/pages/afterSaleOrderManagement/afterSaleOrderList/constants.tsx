import { AfterSaleBillStatusEnum } from '../types';
export enum TabsType {
  /**SKU明细 */
  SkuInfo = '1',
  /**收货人信息 */
  ReceiverInfo = '2',
  /**发票信息 */
  InvoiceInfo = '3',
  /**操作日志 */
  OperateLog = '4',
  /**换货/补发 */
  ExchangeReissueGoods = '5',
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
    label: '换货/补发',
    key: TabsType.ExchangeReissueGoods,
  },
  {
    label: '操作日志',
    key: TabsType.OperateLog,
  },
];

/** 日期类型 */
export enum AfterSaleTimeType {
  '申请时间' = 'createTime',
  '审核时间' = 'confirmTime',
  '确认收货时间' = 'confirmReceiptTime',
  '付款时间' = 'payTime',
}

/**订单状态 */
export { AfterSaleBillStatusEnum as OrderStatus };

/** 售后状态 */
export enum AfterSaleStatusType {
  '待审核' = '1',
  '已审核' = '2',
  '已取消' = '3',
}

export const AfterSaleStatusTypeColor = {
  [AfterSaleStatusType.待审核]: 'warning',
  [AfterSaleStatusType.已审核]: 'success',
  [AfterSaleStatusType.已取消]: 'danger',
};

/** 退货状态 */
export enum ReturnGoodsStatusType {
  '无需退货' = '1',
  '卖家未收货' = '2',
  '卖家已收货' = '3',
}

/** 系统售后类型 */
export enum SystemAfterSaleType {
  '退货退款' = '1',
  '换货' = '2',
  '补发' = '3',
  '仅退款' = '4',
  '维修' = '5',
}

/**线上售后状态 */
export enum OnlineAfterSaleOrderStatus {
  /**待商家审核 */
  WaitAudit = 1,
  /**待买家退货 */
  WaitBuyerReturn = 2,
  /***待商家收货 */
  WaitMerchantReceiving = 3,
  /***待卖家发货 */
  WaitSellerDelivery = 4,
  /**售后成功 */
  AfterSaleSuccess = 5,
  /**待买家收货 */
  WaitBuyerReceiving = 6,
  /**商家拒绝 */
  MerchantReject = 7,
  /**售后关闭 */
  AfterSaleClose = 8,
  /**平台处理中 */
  PlatformProcessing = 9,
}

/**售后异常 */
export enum RefundExceptionStatus {
  推送供应商失败 = 1,

  供应商驳回 = 2,

  推送奇门失败 = 3,

  奇门取消失败 = 4,

  同步奇门收货失败 = 5,

  平台代发 = 6,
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

/****退货状态 */
export const returnGoodsStatusOptions = [
  {
    key: '无需退货',
    value: '1',
  },
  {
    key: '卖家未收货',
    value: '2',
  },
  {
    key: '卖家已收货',
    value: '3',
    children: [
      {
        key: '全部收货',
        value: '4',
      },
      {
        key: '部分收货',
        value: '5',
      },
    ],
  },
];

/**日期类型 */
export const dateTypeOptions = [
  {
    key: '申请时间',
    value: AfterSaleTimeType.申请时间,
  },
  {
    key: '审核时间',
    value: AfterSaleTimeType.审核时间,
  },
  {
    key: '确认收货时间',
    value: AfterSaleTimeType.确认收货时间,
  },
  {
    key: '付款时间',
    value: AfterSaleTimeType.付款时间,
  },
];

/**退货物流单号 */
export const logisticsNumberOptions = [
  {
    key: '退货物流单号',
    value: 'returnLogisticsNoList',
  },
  {
    key: '发货物流单号',
    value: 'deliveryLogisticsNoList',
  },
];
/**售后单号 */
export const afterSaleBillNoOptions = [
  {
    key: '售后单号',
    value: 'afterSaleOrderIdList',
  },
  {
    key: '线上售后单号',
    value: 'afterExtOriginalIdList',
  },
];

/**收件人信息 */
export const receiverInfoOptions = [
  {
    key: '买家账号',
    value: 'buyerNickList',
  },
  {
    key: '收货人',
    value: 'receiverName',
  },
  {
    key: '手机号',
    value: 'receiverMobileList',
  },
];

/**销售退货单号、费用单号、其他收入单号、收款单号、付款单号 */
export const billNoSearchOptions = [
  {
    key: '销售退货单号',
    value: 'afterSaleOrderBillNoList',
  },
  {
    key: '推送单号',
    value: 'pushErpOrderNoList',
  },
  {
    key: '费用单号',
    value: 'expenseBillNoList',
  },
  {
    key: '其他收入单号',
    value: 'otherIncomeBillNoList',
  },
  {
    key: '收款单号',
    value: 'receiveBillNoList',
  },
  {
    key: '付款单号',
    value: 'payBillNoList',
  },
];

/*** 退货单生成状态 */
export enum CreateReturnBillStatusType {
  '未生成' = 1,
  '已生成' = 2,
  '生成失败' = 3,
}

/***退货单生成状态 */
export const createReturnBillsStatus = [
  { key: '未生成', value: CreateReturnBillStatusType['未生成'] },
  { key: '已生成', value: CreateReturnBillStatusType['已生成'] },
  { key: '生成失败', value: CreateReturnBillStatusType['生成失败'] },
];
//提交供应商 /未提交、已提交
export const submitSupplierOptions = [
  { key: '未提交', value: 0 },
  { key: '已提交', value: 1 },
];
