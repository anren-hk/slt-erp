import type { OrderAction } from '../../orderDetails/type';
export * from '../../orderDetails/type';
import {
  SupplierAfterSaleStatusEnum,
  SupplierRefundStatusEnum,
} from '@slt/utils';

import type { ReactNode } from 'react';
import type { YTRequest } from '@slt/net';
import type { BatchOperationResultVO } from '@slt/services';
import type { AfterSaleOrderPermission } from '../permission';
import type { OrderStatus } from '../afterSaleOrderDetail/type';
import type { CommonRecord } from '@slt/base-utils';

export type IQueryFormValuesType = {
  /**申请时间 */
  createTime?: Date[];
  /**审核时间 */
  confirmTime?: Date[];
  /**确认收货时间 */
  confirmReceiptTime?: Date[];
  /**付款时间 */
  payTime?: Date[];
  /**剩余发货时间 */
  leftDeliveryTime?: Date[];
  /**收货人姓名、手机号、省市区  */
  receiverInfoType?: string;
  receiverInfoValue?: string[];
  /**有无旗帜 */
  flagType?: string;
  flagValue?: string[];
  /**有无标签 */
  tagType?: string;
  tagValue?: string[];
  /**包含/排除-规格编码*/
  skuCodeType?: string;
  skuCodeValue?: string[];
  /**店铺-规格编码、商品编码  */
  shopCodeType?: string;
  shopCodeValue?: string[];
  /**店铺-规格id、商品id  */
  shopIdType?: string;
  shopIdValue?: string[];
  logisticsNoFlag?: string;
  logisticsNoList?: string[];
  afterSaleOrderIdListFlag?: string;
  afterSaleOrderIdList?: string[];
  billNoType?: string;
  billNoList?: string[];
  /**售后状态 */
  afterSaleStatusList?: number[];
  /**线上售后状态 */
  mallAfterSaleStatusList?: number[];
  /**退货状态 */
  returnStatusList?: number[];
};

export type SaleOrderAction =
  | OrderAction
  | 'IntelligentApprove'
  | 'ForceApprove'
  | 'pushCloudWarehouse'
  | 'syncQimenFailRetry'
  | 'revokeCloudWarehouseAfterSale';

export interface SaleOrderActionItem {
  title: string;
  action: string;
  statusLimit: OrderStatus[];
  limitText: string;
  onClick?: () => void; // 可选属性
  actionRequest: any;
  success?: () => void; // 可选属性
  error?: () => void; // 可选属性
}

export const AfterSaleStatistics = [
  { label: '即将超时', value: 'approachingTimeout', key: 1 },
  { label: '退款待同意', value: 'refundWaitConfirm', key: 2 },
  { label: '退货待同意 ', value: 'returnWaitConfirm', key: 3 },
  { label: '换货待同意', value: 'exchangeWaitConfirm', key: 4 },
  { label: '补发待同意', value: 'reissueWaitConfirm', key: 5 },
  { label: '换货/补发待商家发货', value: 'reissueWaitSellerDelivery', key: 6 },
  { label: '待提交供应商', value: 'waitSubmitSupplier', key: 7 },
  // { label: '待供应商退款', value: 'waitSupplierRefund', key: 8 },
  // { label: '待退款给分销商 ', value: 'waitRefund', key: 9 },
  { label: '供应商驳回', value: 'supplierReject', key: 10 },
  { label: '生成退货单失败', value: 'generateReturnOrderFailed', key: 11 },
];

export const SupplierAfterSaleStatusColor: Record<
  SupplierAfterSaleStatusEnum,
  string
> = {
  [SupplierAfterSaleStatusEnum.待审核]: 'text-warning',
  [SupplierAfterSaleStatusEnum.已审核]: 'text-success',
  [SupplierAfterSaleStatusEnum.已取消]: 'text',
};

export const SupplierAfterSaleReturnStatusColor: Record<
  SupplierRefundStatusEnum,
  string
> = {
  [SupplierRefundStatusEnum.无需退款]: 'text',
  [SupplierRefundStatusEnum.已退款]: 'text-success',
  [SupplierRefundStatusEnum.未同意退款]: 'text',
  [SupplierRefundStatusEnum.已同意退款待支付]: 'text-warning',
};

// 单个操作项的类型定义
export interface ActionItem {
  // 操作标题
  title: string;
  // 权限ID
  authId?: string;
  // 操作动作标识
  action:
    | 'CancelReceive'
    | 'Approve'
    | 'ReverseApprove'
    | 'CancelException'
    | 'pushCloudWarehouse'
    | 'syncQimenFailRetry'
    | 'revokeCloudWarehouseAfterSale'
    | 'OnlyRefund'
    | 'BuyerReturn'
    | 'BuyerReturnExchange'
    | 'BuyerReceivedAgreeRefund';
  // 是否需要下一步操作
  next: boolean;
  // 操作描述
  description: string | ReactNode;
  // 查询提示
  queryTips: string | boolean;
  // 状态限制列表
  statusLimit?: any[]; // 根据实际使用的枚举类型来定义
  // 验证字段
  validateFiled?: string;
  // 限制文本提示
  limitText: string;
  // 操作请求函数
  actionRequest: (params: any) => YTRequest<BatchOperationResultVO>;
  // 模态框内容（可选）
  modalContent?: string;
  extraParams?: CommonRecord;
}

// actionsApproveModal 的整体类型定义
export interface ActionsApproveModalType {
  Receiving: ActionItem[];
  Approve: ActionItem[];
  Exception: ActionItem[];
  Publish: ActionItem[];
  Platform: ActionItem[];
}

//售后云仓推送状态枚举，这里只是方便前端在某些场景下ts和阅读方便使用，具体业务中推荐直接使用后端接口返回的值为唯一判断标准
export enum CloudWarehousePushStatusEnum {
  未推送 = 0,
  已推送 = 1,
  推送中 = 2,

  推送失败 = 3,
}
