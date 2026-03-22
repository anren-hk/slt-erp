import type { CommonRecord } from '@slt/base-utils';

export type OmsOrderTagDTO = {
  /** 订单标签id */
  id: string;
  /** 订单标签名称 */
  tagName: string;
};
export type OmsOrderTagListDTO = {
  systemTags: OmsOrderTagDTO[];
  customTags: OmsOrderTagDTO[];
};

export type OmsOrderTransferDistributionParams = {
  ids: string[];
  forceDistribution: boolean;
};

export type OmsOrderBatchRemarkModifyParams = {
  /**备注内容 */
  remark?: string;
  /**true:追加、false:覆盖 */
  appendFlag?: boolean;
  append?: boolean;
  /**订单id */
  saleOrderIdList?: string[];
  billIdList?: string[];
  /**查询条件 */
  saleOrderPageQuery?: CommonRecord;
};

export type OmsOrderTenantMarkQueryDTO = {
  tenantId: string;
  tenantName: string;
  /**备注内容 */
  markContent?: string;
  /**备注图片 */
  markPicList?: string[];
  gmtCreateFormat: string;
};

export type OmsOrderTenantMarkParams = {
  saleOrderIdList: string[];
  /**备注内容 */
  markContent?: string;
  /**备注图片 */
  markPicList?: string[];
};
