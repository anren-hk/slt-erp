export enum PrintType {
  /**物流单 */
  'LogisticsBill' = 1,
  /**发货单 */
  'DeliveryBill' = 2,
  /**汇总单 */
  'SummaryBill' = 3,
}

export type PrintModalProps = {
  authId?: string;
  /**打印单据类型 */
  printType: PrintType;
};

export type PrintOrderInfoProps = {
  /**打印订单总数量 */
  totalCount?: number;
  /**物流名称:订单数量 */
  logisticsCountMap?: {
    [key in string]: string;
  };
};

export type PrintCallbackMsgDTO = {
  msg?: string;
  status?: string;
  taskStatus?: string;
  printStatus?: { msg?: string; detail?: string }[];
  results?: { success?: string; failureReason?: string }[];
  success?: string;
  message?: string;
};

export type PrintPreviewMsgDTO = {
  previewURL?: string;
  previewUrl?: string;
  previewImage?: string[];
  detailinfo?: {
    imgdata?: string;
  };
};
