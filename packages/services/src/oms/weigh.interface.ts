export type OmsSaleOrderSettleWeighPassParams = {
  /**订单id */
  saleOrderId: string;
  /**称重重量 */
  weight: number;
  /**是否称重校验通过 */
  mustPass: boolean;
};

export interface OmsSaleOrderSettleWeighMatchOrderDTO {
  /**
   * 物流id
   */
  logisticsId: string;
  /**
   * 物流名称
   */
  logisticsName: string;
  /**
   * 物流单号
   */
  logisticsNo: string;
  /**
   * 订单id-内部交易单号
   */
  saleOrderId: string;
  /**
   * 预估重量
   */
  totalWeight?: string;
  /**
   * 称重重量
   */
  weighWeight?: string;
}

export interface OmsSaleOrderSettleWeighPassDTO {
  /**
   * 是否校验通过，false时弹框
   */
  checkPass: boolean;
  /**
   * 重量误差百分比
   */
  subPercent: string;
  /**
   * 重量误差
   */
  subWeight: string;
  /**
   * 预估重量
   */
  totalWeight: string;
  /**
   * 称重重量
   */
  weight: string;
}
