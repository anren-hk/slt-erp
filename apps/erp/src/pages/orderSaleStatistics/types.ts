export type QueryFormValues = {
  /**日期类型 */
  createTime?: Date[];
  platOrderCreateTime?: Date[];
  payTime?: Date[];
  confirmTime?: Date[];
  deliveryTime?: Date[];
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
  /**仓库 */
  warehouseIdList?: string[];
  /**店铺 */
  shopIdList?: string[];
  /**供应商 */
  supplierIdList?: string[];
  /**客户 */
  distributorIdList?: string[];
  /**物流公司 */
  logisticsIdList?: string[];
  /**商品名称 */
  goodsName?: string;
  //业务类型
  businessTypeList?: string[];
  /**订单来源 */
  srcChannelList?: string[];
  /**线上交易状态 */
  mallOrderStatusList?: string[];
  /**拆分订单 */
  splitFlag?: boolean;
  /**合并订单 */
  mergeFlag?: boolean;
  /**查询维度 */
  groupFieldList?: number;
};
