import type { BizTableRef } from '@slt/biz-ui';
import type { BasicGoodsPageSkuDTO, SupplierPriceBookVO } from '@slt/services';
import type { RefObject } from 'react';

export type ModifySupplierCostPriceDTO = {
  priceCalculate?: PriceType;
  prePrice?: number;
  discount?: number;
};
export type PriceType = {
  basicPrice: number;
  percentage: number;
  operator: number;
  fixedValue: number;
};

export enum ModifyType {
  '直接修改' = 1,
  '公式修改' = 2,
}

export type AddSpecialPriceProps = {
  tableRef: RefObject<BizTableRef<SupplierPriceBookVO>>;
  isEdit?: boolean;
  triggerRender: (showModal: () => void) => void;
  /**
   * @default 'single'
   */
  sceneType?: 'single' | 'batch';
  record?: SupplierPriceBookVO;
};

export type GoodsSpecialPriceDTO = {
  /**特殊价 */
  specialPrice?: number;
  /**特殊折扣 */
  specialDiscount?: number;
} & BasicGoodsPageSkuDTO;

export const priceTypeOptions = [
  {
    label: '基础分销价',
    value: 1,
  },
  {
    label: '固定成本价',
    value: 2,
  },
  {
    label: '最低售价',
    value: 3,
  },
  {
    label: '标准售价',
    value: 4,
  },
  {
    label: '定价',
    value: 6,
  },
];

export const pricesType: { [key: number]: string | number } = {
  1: 'basicDistributionPrice',
  2: 'referenceCost',
  3: 'lowestPrice',
  4: 'standardPrice',
  6: 'price',
};

export type CalculatePriceListType = {
  id: string;
  prePrice: number;
};

export enum SingleOrBatchModifyType {
  '单个编辑修改' = 1,
  '批量编辑修改' = 2,
}
