import type { IOption } from '@slt/base-ui';

/** 维度类型 */
export const enum DimensionTypeEnum {
  /** 规格维度 */
  Sku = 'sku',
  /** 规格+仓库 */
  SkuWarehouse = 'skuWarehouse',
}

export type InventoryReportTableProps = {
  type: DimensionTypeEnum;
};

export type DetailTabSearchParams = {
  billDateTime?: string[];
  billDateTimeStart?: string;
  billDateTimeEnd?: string;
  warehouseIdList?: string[];
  skuId?: IOption;
  warehouseCategoryId?: string;
  warehouseType?: number;
};
