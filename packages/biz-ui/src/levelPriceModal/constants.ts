import { CalculatePriceInputBasicPrice } from '../calculatePriceInput/types';

export const levelOptions = [
  {
    label: '1级',
    value: 'L1',
  },
  {
    label: '2级',
    value: 'L2',
  },
  {
    label: '3级',
    value: 'L3',
  },
  {
    label: '4级',
    value: 'L4',
  },
  {
    label: '5级',
    value: 'L5',
  },
];

interface PriceType {
  label: string;
  value: CalculatePriceInputBasicPrice;
  field?: string;
}

export const defaultPriceTypeObj: { [key: number]: PriceType } = {
  1: {
    label: '基础分销价',
    value: 1,
    field: 'basicDistributionPrice',
  },
  2: {
    label: '成本价',
    value: 2,
  },
  3: {
    label: '最低售价',
    value: 3,
    field: 'lowestPrice',
  },
  4: {
    label: '标准售价',
    value: 4,
    field: 'standardPrice',
  },
  5: {
    label: '固定值',
    value: 5,
  },
  6: {
    label: '定价',
    value: 6,
    field: 'price',
  },
};

export const defaultPriceTypeObjValues = Object.values(defaultPriceTypeObj);

// NOTE: 固定值需要位于最后
export const defaultPriceTypeOptions = [
  ...defaultPriceTypeObjValues.filter(
    (item) => item.value !== CalculatePriceInputBasicPrice.固定值,
  ),
  defaultPriceTypeObjValues.find(
    (item) => item.value === CalculatePriceInputBasicPrice.固定值,
  ),
];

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
