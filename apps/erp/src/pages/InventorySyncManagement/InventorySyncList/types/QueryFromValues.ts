export type QueryFormValues = {
  /**日期类型 */
  lastSyncTime?: Date[];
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
  platformSkuId?: string;
  platformItemId?: string;
  platformItemNo?: string;
  platformItemSkuNo?: string;
  type?: number;
  startTime?: string;
  endTime?: string;
  platformSkuNo?: string;
};
