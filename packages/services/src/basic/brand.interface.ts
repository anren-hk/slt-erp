export type BrandQuery = {
  /**
   * 品牌名称
   */
  brandName?: string;
  /**
   * 是否启用
   */
  enable?: boolean;
  /** 分享对账单需要的参数 */
  tenantId?: string;
};

export interface BrandVO {
  /**
   * 品牌名称
   */
  brandName: string;
  /**
   * 是否启用
   */
  enable?: boolean;
  id: string;
}

export type BasicBrandSaveQuery = {
  id?: string;
  brandName?: string;
};
