import { enumToOptions } from '@slt/utils';
import type { DefaultOptionType, SelectProps } from '@slt/base-ui';

export type CalculatePrice = {
  basicPrice?: CalculatePriceInputBasicPrice;
  percentage?: number;
  operator?: CalculatePriceInputOperator;
  fixedValue?: number | null;
};

export type CalculatePriceInputProps = {
  value?: CalculatePrice;
  onChange?: (value: CalculatePrice) => void;
  customFixedBasicPrice?: number;
  /**价格类型*/
  priceTypeOptions?: DefaultOptionType[];
  /**公式符合*/
  calculateOptions?: DefaultOptionType[];
  basicPriceSelectProps?: SelectProps;
  defaultBasicPrice?: CalculatePriceInputBasicPrice;
  /** 输入金额位数，默认2 */
  inputPricePrecision?: number;
};

export enum CalculatePriceInputOperator {
  '+' = 1,
  '-' = 2,
  '×' = 3,
  '/' = 4,
}

export enum CalculatePriceInputBasicPriceAll {
  '基础分销价' = 1,
  '成本价' = 2,
  '最低售价' = 3,
  '标准售价' = 4,
  '固定值' = 5,
  '定价' = 6,
  '分销价' = 7,
  '1~5级分销价' = 8,
}

//TODO 这个地方枚举现在多了一个 为了不影响现有功能，所以重新定义一个完全体的，后续统一
/**
 * 这里的类型是用于修改价格弹窗中的价格类型选择。
 * 而@enum CalculatePriceInputBasicPriceAll 是所有价格相关的类型，两者不冲突
 */
export enum CalculatePriceInputBasicPrice {
  '基础分销价' = 1,
  '成本价' = 2,
  '最低售价' = 3,
  '标准售价' = 4,
  '固定值' = 5,
  '定价' = 6,
  '分销价' = 7,
}

export enum CalculatePriceOtherBasicPrice {
  '1到5级分销价' = 8,
}

export const CalculatePriceInputBasicPriceOptions = enumToOptions(
  CalculatePriceInputBasicPrice,
) as DefaultOptionType[];

export const CalculatePriceInputOperatorOptions = enumToOptions(
  CalculatePriceInputOperator,
) as DefaultOptionType[];
