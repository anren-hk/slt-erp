import { BillTypeEnum, type BillTypeDataValue } from '@slt/utils';

/**
 * @Desc: 获取销售/采购出库单和退货单
 * @return {*}
 * @param {BillTypeDataValue} types 单据类型数组
 * @param {number} type 1、客户 2、供应商
 */
export const getBillType = (type: number, types?: BillTypeDataValue[]) => {
  if (!types || types.length === 0) {
    return [];
  }
  return types.filter((item) => {
    if (type === 1) {
      return (
        item.value === BillTypeEnum.销售出库单 ||
        item.value === BillTypeEnum.销售退货单
      );
    } else if (type === 2) {
      return (
        item.value === BillTypeEnum.采购入库单 ||
        item.value === BillTypeEnum.采购退货单
      );
    } else {
      return [];
    }
  });
};
