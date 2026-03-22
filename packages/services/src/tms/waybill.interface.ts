export type QueryPrintParams = {
  orderIds: string[];
  /**打印类型
   * 物流单：1、发货单：2、汇总单：3
   */
  templateType: number;
  /**是否预览 */
  preview?: boolean;
  /**物流单-打印后是否直接发货 */
  printAfterDelivery?: boolean;
};

export type WaybillPrintDataDTO = { [key in string]: string[] };
