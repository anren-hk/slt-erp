import type { CommonSelectEnumString, WarehouseTypeEnum } from '@slt/utils';

export type SearchType = {
  warehouseType?: WarehouseTypeEnum;
  warehouseStatus?: 1 | 0;
  warehouseCategoryId?: string;
  goodsSkuIdList: { value: string; label: string | null }[];
  warehouseIdList: CommonSelectEnumString[];
  numberFilterTypeList: NumberFilterType[];
};

export enum NumberFilterType {
  '不显示实际库存为0' = 1,
  '只显示实际库存为0' = 2,
  '不显示实际库存为负' = 3,
  '只显示实际库存为负' = 4,
}

export enum AngleView {
  '横向库存' = '0',
  '纵向库存' = '1',
}

export type DisplayedColumns = {
  title: string;
  key: string;
  children: Array<{
    title: string;
    key: string;
    width: number;
  }>;
};

export type TabSearchWithNumberFilter = {
  numberFilterTypeList?: NumberFilterType[];
};
