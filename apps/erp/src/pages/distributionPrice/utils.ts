import type { DefaultOptionType } from '@slt/base-ui';
import {
  CalculatePriceInputOperator,
  type CalculatePrice,
  type CalculatePriceInputBasicPrice,
} from '@slt/biz-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { isNil } from 'lodash-es';
import { customLabel } from './constant';
import { retainNumberTwoDecimal } from '@slt/base-utils';

/**选择的价格类型是否是 自定义 */
export const checkIsCustomPrice = (params: {
  priceType?: number;
  priceTypeOptions: DefaultOptionType[];
}) => {
  const { priceType, priceTypeOptions } = params;
  if (!priceType) {
    return false;
  }

  const result = priceTypeOptions?.find((item) => {
    return item.label === customLabel && item.value === priceType;
  });
  return !!result;
};

interface PriceType {
  label: string;
  value: CalculatePriceInputBasicPrice;
  field:
  | 'basicDistributionPrice'
  | 'standardPrice'
  | 'referenceCost'
  | 'lowestPrice'
  | 'pricingPrice';
}

//referenceCost
export const priceTypeObj: { [key: number]: PriceType } = {
  1: {
    label: '基础分销价',
    value: 1,
    field: 'basicDistributionPrice',
  },
  2: {
    label: '标准售价',
    value: 2,
    field: 'standardPrice',
  },
  3: {
    label: '成本价',
    value: 3,
    field: 'referenceCost',
  },
  4: {
    label: '最低售价',
    value: 4,
    field: 'lowestPrice',
  },
  6: {
    label: '最低售价',
    value: 6,
    field: 'pricingPrice',
  },
};

/** 公式计算对应的特殊价 */
export const calcFormulaPrice = (params: {
  skuInfo: BasicGoodsPageSkuDTO;
  formula: Required<CalculatePrice>;
}) => {
  const { skuInfo, formula } = params;

  const { basicPrice, fixedValue, operator, percentage } = formula;

  if (!basicPrice) {
    return undefined;
  }

  const configField = priceTypeObj?.[basicPrice]?.field;

  let price = skuInfo[configField];
  if (configField && !isNil(price)) {
    switch (operator) {
      // +
      case CalculatePriceInputOperator['+']: {
        price = price * (percentage / 100) + (fixedValue ?? 0);
        break;
      }
      // -
      case CalculatePriceInputOperator['-']: {
        price = price * (percentage / 100) - (fixedValue ?? 0);
        break;
      }
    }
  }

  return price || price === 0 ? +retainNumberTwoDecimal(price) : undefined;
};
