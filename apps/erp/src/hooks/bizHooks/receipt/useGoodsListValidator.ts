import { useCallback } from 'react';
import type { BillTypeEnum } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  /**单据类型 */
  billType: BillTypeEnum;
};

/**
 * 商品明细编辑表格字段校验，适用于采购类、销售类单据；
 * 采购类：采购入库单、采购订单、采购退货单
 * 销售类：销售出库单、销售退货单
 */
export const useGoodsListValidator = (props: Props) => {
  const { billType } = props;

  const goodsListValidator = useCallback(
    <T extends CommonRecord>(_: unknown, list: T[]) => {
      /**数量字段名，采购类：purchaseQty、销售类：saleQty */
      // const quantityField = [
      //   BillTypeEnum.销售出库单,
      //   BillTypeEnum.销售退货单,
      // ].includes(billType)
      //   ? 'saleQty'
      //   : 'purchaseQty';

      // if (!list?.length) {
      //   return Promise.reject('请至少添加一个商品');
      // }

      /**必填项 */
      // const hasEmptyField = list.some(
      //   (item) =>
      //     isNil(item[quantityField]) ||
      //     isNil(item.costAmount) ||
      //     isNil(item.totalAmount) ||
      //     isNil(item.discount) ||
      //     isNil(item.discountCostAmount) ||
      //     isNil(item.discountTotalAmount),
      // );
      // if (hasEmptyField) {
      //   return Promise.reject('存在必填项未填写');
      // }

      /**金额超过最大值 */
      // const hasMaxInputDecimal = list.some(
      //   (item) =>
      //     Number(item[quantityField] || 0) > maxInputDecimal ||
      //     Number(item.costAmount || 0) > maxInputDecimal ||
      //     Number(item.totalAmount || 0) > maxInputDecimal ||
      //     Number(item.discountCostAmount || 0) > maxInputDecimal ||
      //     Number(item.discountTotalAmount || 0) > maxInputDecimal,
      // );
      // if (hasMaxInputDecimal) {
      //   return Promise.reject('存在数量或金额超过系统范围');
      // }

      /**单价金额异常情况
       * 折扣、折后单价、折后金额有值，但折前单价和折前金额无值
       */
      const errorRowNo = list.findIndex(
        (item) =>
          Number(item.discount || 0) > 0 &&
          Number(item.discountCostAmount || 0) > 0 &&
          Number(item.discountTotalAmount || 0) > 0 &&
          Number(item.costAmount || 0) <= 0 &&
          Number(item.totalAmount || 0) <= 0,
      );
      if (errorRowNo > -1) {
        return Promise.reject(
          new Error(
            `第${errorRowNo + 1}行校验未通过（存在折前单价、折前金额异常情况）`,
          ),
        );
      }

      return Promise.resolve();
    },
    [],
  );

  return {
    goodsListValidator,
  };
};
