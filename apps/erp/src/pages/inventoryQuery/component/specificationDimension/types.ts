import type { IOption } from '@slt/base-ui';
import type { SpecificationDimensionParams } from '@slt/services';
import type { NumberFilterType } from '../../type';

export type SpecificationDimensionForm = Omit<
  SpecificationDimensionParams,
  'warehouseCategoryId' | 'goodsSkuIdList'
> & {
  goodsSkuIdList?: IOption[];
  warehouseCategoryId?: IOption;
  numberFilterTypeList?: NumberFilterType[];
};
