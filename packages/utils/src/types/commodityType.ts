export enum CommodityType {
  自发商品 = '自',
  代发商品 = '代',
}

export type BooleanNumber = 0 | 1;

export const EnableOptions = [
  { label: '启用', value: 1 },
  { label: '停用', value: 0 },
];

export const enableBooleanOptions = [
  { label: '启用', value: true },
  { label: '停用', value: false },
];
export enum IsVolume {
  否 = 0,
  是 = 1,
}

export const YesNoOptions = [
  {
    label: '否',
    value: 0,
    key: '否',
  },
  {
    label: '是',
    value: 1,
    key: '是',
  },
];
