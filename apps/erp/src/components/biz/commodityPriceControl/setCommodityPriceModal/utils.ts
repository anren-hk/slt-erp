import { msgWarn } from '@slt/base-ui';
import {
  CalculatePriceInputBasicPrice,
  type CalculatePrice,
} from '@slt/biz-ui';
import { isNil } from 'lodash-es';

/**
 * 控价场景自己维护的
 * 但尽量和 CalculatePriceInputBasicPrice 枚举保持一致
 */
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
  {
    label: '固定值',
    value: 5,
  },
];

export const getBasicPriceType = (value?: number) => {
  return (
    priceTypeOptions.find((item) => item.value === value) ?? {
      label: '固定值',
      value: 5,
    }
  );
};

export const calculateOptions = [
  {
    label: '+',
    value: 1,
  },
  {
    label: '-',
    value: 2,
  },
];

const calcPriceByFormula = (price: number, formulaConfig: CalculatePrice) => {
  const { operator, percentage, fixedValue } = formulaConfig;

  if (isNil(price) || isNil(percentage) || isNil(fixedValue)) {
    return Number.NaN;
  }

  return Number(
    price * (percentage / 100) + (operator === 1 ? 1 : -1) * fixedValue,
  );
};

const isFormulaCanCalc = (formulaConfig: CalculatePrice) => {
  // 1是随便用一个数字，仅判断公式可计算
  return !Number.isNaN(calcPriceByFormula(1, formulaConfig));
};

export const checkFormulaCanCalc = (
  lowestPrice: CalculatePrice,
  highestPrice: CalculatePrice,
) => {
  let canLowestPriceCalc = true;
  let canHighestPriceCalc = true;
  if (lowestPrice?.basicPrice !== CalculatePriceInputBasicPrice.固定值) {
    canLowestPriceCalc = isFormulaCanCalc(lowestPrice);
  }
  if (highestPrice?.basicPrice !== CalculatePriceInputBasicPrice.固定值) {
    canHighestPriceCalc = isFormulaCanCalc(highestPrice);
  }
  if (!canLowestPriceCalc && canHighestPriceCalc) {
    msgWarn('最低价公式无法计算，不执行批量处理');
  } else if (canLowestPriceCalc && !canHighestPriceCalc) {
    msgWarn('最高价公式无法计算，不执行批量处理');
  } else if (!canLowestPriceCalc && !canHighestPriceCalc) {
    msgWarn('最低价、最高价公式无法计算，不执行批量处理');
  }
  return canLowestPriceCalc || canHighestPriceCalc;
};

export const getPriceFieldName = (basicPrice: number | undefined) => {
  switch (basicPrice) {
    case 1:
      return 'basicDistributionPrice';
    case 2:
      return 'costPrice';
    case 3:
      return 'lowestPrice';
    case 4:
      return 'standardPrice';
    case 6:
      return 'pricingPrice';
    default:
      return '';
  }
};

// 根据公式计算实际范围价
export const getRealPrice = (
  basicPrice: number | undefined,
  value: Record<string, any>,
  lowestPrice: CalculatePrice,
  highestPrice: CalculatePrice,
) => {
  const fieldName = getPriceFieldName(basicPrice);

  if (!fieldName) {
    if (basicPrice === 5) {
      return {
        start: lowestPrice?.fixedValue ?? undefined,
        end: highestPrice?.fixedValue ?? undefined,
      };
    }
  } else {
    if (value?.[fieldName]) {
      const startPrice = calcPriceByFormula(value?.[fieldName], lowestPrice);
      const endPrice = calcPriceByFormula(value?.[fieldName], highestPrice);
      const result: { start?: number; end?: number } = {};
      if (!Number.isNaN(startPrice)) {
        result.start = parseFloat(startPrice.toFixed(4));
      }
      if (!Number.isNaN(endPrice)) {
        result.end = parseFloat(endPrice.toFixed(4));
      }
      return result;
    }
  }
  return undefined;
};

export enum ControlDistributorType {
  '全部分销商' = 0,
  '指定分销商' = 1,
  '排除分销商' = 2,
}
