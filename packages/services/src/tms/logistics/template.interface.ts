export type LogisticsTemplatePrintConfigSaveParams = {
  printType: number;
  configInfoDTO: ConfigInfoDTO;
};

export type LogisticsTemplatePrintConfig = {
  configInfoDTO: ConfigInfoDTO;
};

/**配置信息*/
export interface ConfigInfoDTO {
  /**
   * 自定义区域
   */
  customAreaInfo?: string;

  /**相同商品编码的商品汇总打印 */
  summarySkuNum?: boolean;
  /**
   * 分页大小
   */
  pageSize?: number;
  /**
   * 是否打印赠品
   */
  printGiftGoods?: boolean;
  /**
   * 是否打印组合商品
   */
  printGroupGoods?: boolean;
  /**
   * 是否拆页打印
   */
  splitPage?: boolean;
}
