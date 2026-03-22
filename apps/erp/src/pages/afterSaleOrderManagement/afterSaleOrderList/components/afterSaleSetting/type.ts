export interface AfterSalesSettingProps {
  /**
   * 售后单id
   */
  afterSaleOrderId: string;
  afterSaleProxyDeliveryAutoPush?: boolean;
  afterSaleRefundAutoAudit?: boolean;
  afterSaleAutoPush?: boolean;

  /***自动上传备注 */
  afterSaleReceiptAutoUploadRemarkFlag?: boolean;
  afterSaleReceiptFlag?: boolean;
  afterSaleReceiptRemarkTemplate?: string;
  afterSaleGenSaleAutoUploadRemarkFlag?: boolean;
  afterSaleGenSaleFlag?: boolean;
  afterSaleGenSaleNode?: string | number;
  afterSaleGenSaleRemarkTemplate?: string;
  afterSaleRefundCompletedAutoConfirm?: boolean;
  afterAmountCanGreaterThanOrderAmount?: boolean;
}

export enum AfterSaleSettingEnum {
  推送设置 = '1',
  授权设置 = '2',
  备注设置 = '3',
  其他设置 = '4',
}
