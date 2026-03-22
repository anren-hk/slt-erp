const minPrice = 0;
const maxPrice = 99999;

const minWeight = 0;
const maxWeight = 9999;

export const inputNumberProps = {
  weight: {
    min: minWeight,
    max: maxWeight,
    precision: 4,
    step: 0.0001,
  },
  price: {
    min: minPrice,
    max: maxPrice,
    precision: 2,
    step: 0.01,
  },
};

export const priceInputNumberWidth = 90;

export const weightInputNumberWidth = 100;

/**
 * 计价方式
 * @description 1：首重费用+续重费用（续重=订单重量-首重）
 * @description 2：首续重单独计费（小于等于首重，运费为首重费用；大于首重，运费为续重费用（续重从0开始计算））
 */
export enum CalculateMethodEnum {
  FirstWeightPlusContinueWeight = 1,
  FirstWeightAndContinueWeight = 2,
}

export const calculateMethodOptions = [
  {
    label: '首重费用+续重费用（续重=订单重量-首重）',
    value: CalculateMethodEnum.FirstWeightPlusContinueWeight,
  },
  {
    label:
      '首续重单独计费（小于等于首重，运费为首重费用；大于首重，运费为续重费用（续重从0开始计算））',
    value: CalculateMethodEnum.FirstWeightAndContinueWeight,
  },
];
