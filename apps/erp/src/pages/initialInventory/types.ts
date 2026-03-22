import type { InventoryOpeningDetailSkuVO } from '@slt/services';
import type { detailModalSkuListName } from './constants';

export enum DisplayDimension {
  '商品库存(SPU)' = '1',
  '规格库存(SKU)' = '2',
}

export type InventoryDetailFormData = {
  goodsInfo: string;
  [detailModalSkuListName]?: Array<InventoryOpeningDetailSkuVO>;
};
