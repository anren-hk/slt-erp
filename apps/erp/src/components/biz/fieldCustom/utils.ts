import { FieldCustomBusinessType } from '@slt/utils';

export const getFieldCustomTitle = (type: FieldCustomBusinessType) => {
  if (type === FieldCustomBusinessType.商品) {
    return '商品字段自定义';
  }
};
