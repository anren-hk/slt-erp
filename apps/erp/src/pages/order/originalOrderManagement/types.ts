export type QueryFormValues = {
  /**日期类型 */
  orderCreateTime?: Date[];
  payTime?: Date[];
  deliveryTime?: Date[];
  /**线上交易单号 */
  extOriginalIdList?: string[];
  /**原始订单号 */
  sourceExtOriginalIdList?: string[];
  /**线上交易状态 */
  tradeStatusList?: number[];
  /**店铺 */
  shopIdList?: string[];
  /**转单状态 */
  transferStatus?: string;
  /**转单方式 */
  transferType?: string;
  /**订单来源 */
  srcChannelList?: string[];
  /**付款状态 */
  payStatus?: string;
  /**货主 */
  ownerWarehouseDockingIdList?: string[];
};
