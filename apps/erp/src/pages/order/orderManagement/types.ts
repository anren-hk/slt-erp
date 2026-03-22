import type { RegionTreeOption } from '@slt/biz-ui';
import type { OrderAction } from '../../orderDetails/type';
import type { OrderStatus } from './constants';
import type { CommonRecord } from '@slt/base-utils';
export * from '../../orderDetails/type';
export type QueryFormValues = {
  /**创建时间 */
  createTime?: Date[];
  /**下单时间 */
  platOrderCreateTime?: Date[];
  /**付款时间 */
  payTime?: Date[];
  /**审核时间 */
  confirmTime?: Date[];
  /**打印时间 */
  printTime?: Date[];
  /**发货时间 */
  deliveryTime?: Date[];
  /**截止发货时间 */
  deadlineDeliveryTime?: Date[];
  /**验货时间 */
  inspectionTime?: Date[];
  /**称重时间 */
  weightTime?: Date[];
  /**剩余发货时间 */
  leftDeliveryTime?: Date[];
  receiverInfoType?: string;
  /**买家账号、手机号、收货人 */
  receiverInfoValue?: string[];
  /**省、市、区 */
  receiverAddressValue?: RegionTreeOption[][];
  /**包含标签 */
  includeTagList?: { label: string; value: string }[];
  /**排除标签 */
  excludeTagList?: { label: string; value: string }[];
  /**包含/排除-规格编码*/
  skuCodeType?: string;
  skuCodeValue?: string[];
  /**内部订单号 */
  saleOrderIdList?: string[];
  /**线上交易单号 */
  extOriginalIdList?: string[];
  /**原始订单号 */
  sourceExtOriginalIdList?: string[];
  logisticsNoFlag?: string;
  /**物流单号 */
  logisticsNoList?: string[];
  /**订单状态 */
  orderStatusList?: string[];
  /**异常状态 */
  exceptionIdList?: string;
  /**仓库 */
  warehouseIdList?: string[];
  /**货主 */
  ownerWarehouseDockingIdList?: string[];
  /**店铺 */
  shopIdList?: { label: string; value: string }[];
  /**供应商 */
  supplierIdList?: string[];
  /**客户 */
  distributorIdList?: string[];
  /**配送方式 */
  deliveryMethod?: string;
  /**物流公司 */
  logisticsIdList?: string[];
  /**物流单打印 */
  printStatus?: string;
  /**验货状态 */
  inspectionStatus?: string;
  /*剩余发货时间*/
  leftProcessQueryType?: string;
  remarkFlag?: string;
  /**系统备注 */
  remark?: string;
  /**商品名称 */
  goodsName?: string;
  /**商品数量 */
  packageNumMin?: number;
  packageNumMax?: number;
  /**商品种类 */
  categoryNumMin?: string;
  categoryNumMax?: string;
  /**预估重量 */
  weightMin?: number;
  weightMax?: number;
  //业务类型
  businessTypeList?: string[];
  /**订单来源 */
  srcChannelList?: string[];
  /**商家实收 */
  sellerActualReceiveAmountMin?: number;
  sellerActualReceiveAmountMax?: number;
  /**运费收入 */
  postAmountMin?: number;
  postAmountMax?: number;
  /**线上交易状态 */
  mallOrderStatusList?: string[];
  /**同步发货状态 */
  platformDeliveryStatusList?: string[];
  /**生成出库单 */
  genBillStatusList?: string[];
  /**称重状态 */
  weighStatus?: string;
  /**称重重量 */
  weighWeightMin?: number;
  weighWeightMax?: number;
  /**买家留言标识 */
  wordsFlag?: number;
  /**买家留言&卖家备注标识 */
  buyerWordsFlag?: number;
  /**买家留言 */
  buyerWords?: string;
  sellerWordsFlag?: number;
  /**卖家备注 */
  sellerWords?: string;
  /**其他查询项 */
  otherStatusList?: string[];
  /**运费收入 */
  postAmount?: CommonRecord;
  /**商家实收 */
  sellerActualReceiveAmount?: CommonRecord;
  /**称重重量 */
  weighWeight?: CommonRecord;
};

export type SaleOrderAction =
  | OrderAction
  | 'IntelligentApprove'
  | 'ForceApprove';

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
