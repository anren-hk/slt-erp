import { correctNumPrecision } from '@slt/base-utils';
import {
  CalculatePriceInputBasicPrice,
  defaultPriceTypeObj,
  OperatorTypeEnum,
  type LevelPriceFormValues,
} from '@slt/biz-ui';
import { HUNDRED, zeroNumber } from '@slt/utils';
import { isNil } from 'lodash-es';

export const calcPriceByLevelPriceSetting = (params: {
  skuData: Record<string, number | undefined>;
  levelPriceConfig?: LevelPriceFormValues;
  field?: string;
  /**
   * 是否是使用存储的配置自动计算等级价
   * @default true
   */
  isAuto?: boolean;
}) => {
  const { skuData, levelPriceConfig, field, isAuto = true } = params;

  if (!levelPriceConfig) {
    return skuData;
  }

  const newSkuData = { ...skuData };
  Object.entries(levelPriceConfig).forEach((config) => {
    const [key, setting] = config;
    const { basicPrice, fixedValue, operator, percentage } = setting;

    // 如果当前设置是自动计算等级价，则跳过固定值计算
    if (
      (isAuto && basicPrice === CalculatePriceInputBasicPrice.固定值) ||
      !basicPrice
    ) {
      return;
    }

    const configField = defaultPriceTypeObj?.[basicPrice]?.field;
    if (field && field !== configField) {
      return;
    }

    // basicPrice为选择时可能为undefined
    const priceField = field ?? configField;
    // priceField为undefined说明是设置的固定值，则价格直接取固定值
    let price = priceField ? skuData[priceField] : fixedValue;
    if (priceField && !isNil(price)) {
      switch (operator) {
        // +
        case OperatorTypeEnum.Add: {
          price = price * (percentage / HUNDRED) + (fixedValue ?? zeroNumber);
          break;
        }
        // -
        case OperatorTypeEnum.Subtract: {
          price = price * (percentage / HUNDRED) - (fixedValue ?? zeroNumber);
          break;
        }
      }
    }

    // if (isNil(price)) {
    //   skuData[key] = undefined;
    // } else {
    //   // 不能为负数
    //   skuData[key] = price < 0 ? 0 : correctNumPrecision(price);
    // }
    newSkuData[key] = isNil(price) ? undefined : correctNumPrecision(price);
  });

  return newSkuData;
};
