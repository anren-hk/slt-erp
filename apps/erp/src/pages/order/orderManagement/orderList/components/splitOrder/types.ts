export type SplitOrderSkuDetailDTO = {
  id: string;
  goodsPic?: string;
  goodsName?: string;
  goodsCode?: string;
  skuName?: string;
  skuCode?: string;
  goodsNum?: number;
  weight?: number;
  /**单个商品重量 */
  singleWeight?: number;
  /** 可拆分数量*/
  splitMaxNum?: number;
  /** 拆分数量*/
  splitNum?: number;
  /**供应商id */
  supplierId?: string;
  /**供应商名称 */
  supplierName?: string;
  /**可销库存 */
  saleInventoryNum?: number;
};

export type SplitOrderDTO = {
  /**拆分订单总商品数量 */
  numTotal: number;
  /**拆分订单总重量 */
  weightTotal: number;
  goodsList: SplitOrderSkuDetailDTO[];
};

export type ConfirmSplitDetailDTO = {
  goodsPic?: string;
  goodsName?: string;
  goodsCode?: string;
  /**供应商id */
  supplierId?: string;
  /**供应商名称 */
  supplierName?: string;
  skuName?: string;
  skuCode?: string;
  splitMaxNum?: number;
};
