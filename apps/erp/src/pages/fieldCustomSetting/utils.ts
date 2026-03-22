import type { GoodsInfoFieldCustomSetting } from '@slt/services';

export const getGoodsInfoFieldValue = <
  K extends keyof GoodsInfoFieldCustomSetting,
>(data: {
  list?: GoodsInfoFieldCustomSetting[];
  index: number;
  field: K;
}): GoodsInfoFieldCustomSetting[K] | undefined => {
  const { list = [], index, field } = data;

  return list[index]?.[field];
};
