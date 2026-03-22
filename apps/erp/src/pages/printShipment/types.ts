import type { RegionTreeOption } from '@slt/biz-ui';

export type QueryFormValues = {
  createTime?: Date[];
  platOrderCreateTime?: Date[];
  payTime?: Date[];
  confirmTime?: Date[];
  printTime?: Date[];
  deliveryTime?: Date[];
  deadlineDeliveryTime?: Date[];
  inspectionTime?: Date[];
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
  /**订单状态 */
  orderStatusList?: number[];
  /**仓库 */
  warehouseIdList?: string[];
  /**货主 */
  ownerWarehouseDockingIdList?: string[];
  /**客户 */
  distributorIdList?: string[];
  /**物流公司 */
  logisticsIdList?: string[];
  /**店铺 */
  shopIdList?: string[];
  /**打印状态 */
  printStatus?: string;
  /**物流单打印次数 */
  printCountStart?: number;
  printCountEnd?: number;
  /**发货单打印 */
  deliveryOrderPrintStatus?: string;
  /**验货状态 */
  inspectionStatus?: string;
  /**剩余发货时间 */
  leftProcessQueryType?: string;
  /**商品数量 */
  packageNumMin?: number;
  packageNumMax?: number;
  /**商品种类 */
  categoryNumMin?: number;
  categoryNumMax?: number;
  /**预估重量 */
  weightMin?: number;
  weightMax?: number;
  /**业务类型 */
  businessTypeList?: string[];
  /**订单来源 */
  srcChannelList?: string[];
  printCount?: number;
};
