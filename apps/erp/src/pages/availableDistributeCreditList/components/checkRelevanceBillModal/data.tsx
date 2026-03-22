import { ColumnWidth } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableColumnType } from '@slt/biz-ui';
import { OrderBillBusinessType, PLACEHOLDER } from '@slt/utils';

export const billShowColumnKeys = {
  /** 销售出库单、销售退货单、费用单、其他收入单 */
  cost: [
    'billNo',
    'billDateTime',
    'billTypeText',
    'discountTotalAmount',
    'receivedArrears',
    'remark',
    'salesManName',
  ],
  /** 信用额度充值、信用额度削减单 */
  credit: [
    'billNo',
    'billDateTime',
    'billTypeText',
    'totalAmount',
    'remark',
    'salesManName',
  ],
  /** 预收款单、预付款单 */
  advance: [
    'billNo',
    'billDateTime',
    'billTypeText',
    'discountTotalAmount',
    'remark',
    'salesManName',
  ],
  /** 收款单 */
  receive: [
    'billDateTime',
    'billTypeText',
    'discountTotalAmount',
    'preReceived',
    'remark',
    'salesManName',
  ],
  /** 付款单 */
  payment: [
    'billDateTime',
    'billTypeText',
    'discountTotalAmount',
    'prePayment',
    'remark',
    'salesManName',
  ],
};

export const basicColumns: BizTableColumnType<CommonRecord>[] = [
  { title: '单据编号', key: 'billNo' },
  { title: '单据时间', key: 'billDateTime' },
  { title: '单据类型', key: 'billTypeText' },
  { title: '单据金额', key: 'discountTotalAmount' },
  { title: '使用预付款金额', key: 'prePayment' },
  { title: '使用预收款金额', key: 'preReceived' },
  { title: '信用额度变化量', key: 'totalAmount' },
  { title: '本单欠款', key: 'receivedArrears' },
  { title: '单据备注', key: 'remark' },
  { title: '业务员', key: 'salesManName' },
];

/** 销售订单列表 */
export const saleOrderColumns: BizTableColumnType<CommonRecord>[] = [
  {
    title: '原始订单号',
    key: 'mallOrderId',
    width: 140,
  },
  {
    title: '线上交易单号',
    key: 'extOriginalId',
    width: 140,
  },
  {
    title: '订单类型',
    key: 'businessType',
    render: (_, { businessType }) =>
      businessType ? OrderBillBusinessType[businessType] : PLACEHOLDER,
  },
  {
    title: '下单时间',
    key: 'gmtCreate',
    width: ColumnWidth.Time,
  },
  {
    title: '店铺',
    key: 'shopName',
  },
  {
    title: '商品销售金额',
    key: 'goodsAmount',
  },
  {
    title: '运费收入',
    key: 'postAmount',
  },
  {
    title: '商家实收',
    key: 'sellerActualReceiveAmount',
  },
  {
    title: '采购货款',
    key: 'purchaseRealPayAmount',
  },
  {
    title: '运费成本',
    key: 'userPostAmount',
  },
  {
    title: '采购金额',
    key: 'purchasePayAmount',
  },
  {
    title: '订单状态',
    key: 'orderStatusCaption',
  },
];
