import { type FormInstance } from '@slt/base-ui';
import { useCallback } from 'react';
import type { SaleBillDetailDTO } from '../../types';
import { retainNumberTwoDecimal } from '@slt/base-utils';

type Props = {
  form: FormInstance;
};

export const useWatchFieldsCalc = (props: Props) => {
  const { form } = props;

  /**计算本单欠款金额
   * 本单应收-收款金额-使用预收款
   */
  const computeArrears = useCallback(
    (discountTotalAmount?: number) => {
      /**本单应收 */
      const newDiscountTotalAmount =
        discountTotalAmount ||
        Number(form.getFieldValue('discountTotalAmount')) ||
        0;
      /**收款金额 */
      const receivedAmount = Number(form.getFieldValue('receivedAmount')) || 0;
      /**使用预收款 */
      const prepaidPayment = Number(form.getFieldValue('prepaidPayment')) || 0;

      const receivedArrears = retainNumberTwoDecimal(
        Number(newDiscountTotalAmount) -
          Number(receivedAmount) -
          Number(prepaidPayment),
      );
      form.setFieldValue('receivedArrears', receivedArrears);
    },
    [form],
  );

  /**商品明细变化计算本单应收金额、优惠金额*/
  const computeTotalAmount = useCallback(
    (dataSource: SaleBillDetailDTO[]) => {
      /**本单应收 需要加上运费收入*/
      let newDiscountTotalAmount = Number(
        form.getFieldValue('freightAmount') || 0,
      );

      /**优惠金额 */
      let newDiscountAmount = 0;
      dataSource?.forEach((item) => {
        const { isChild, discountTotalAmount = 0, discountAmount = 0 } = item;
        if (!isChild) {
          newDiscountTotalAmount = retainNumberTwoDecimal(
            newDiscountTotalAmount + Number(discountTotalAmount),
          );
          newDiscountAmount = retainNumberTwoDecimal(
            newDiscountAmount + Number(discountAmount),
          );
        }
      }, 0);

      form.setFieldsValue({
        discountTotalAmount: newDiscountTotalAmount,
        discountAmount: newDiscountAmount,
      });
      computeArrears(newDiscountTotalAmount);
    },
    [computeArrears, form],
  );

  /**运费收入改变计算本单应收金额 */
  const computeTotalAmountByFreightAmount = useCallback(
    (dataSource: SaleBillDetailDTO[]) => {
      /**本单应收 需要加上运费收入*/
      const freightAmount = Number(form.getFieldValue('freightAmount') || 0);

      const newDiscountTotalAmount = retainNumberTwoDecimal(
        dataSource.reduce((pre, next) => {
          const { discountTotalAmount = 0, isChild } = next;
          return isChild ? pre : pre + Number(discountTotalAmount);
        }, freightAmount),
      );

      form.setFieldsValue({
        discountTotalAmount: newDiscountTotalAmount,
      });
      computeArrears(newDiscountTotalAmount);
    },
    [computeArrears, form],
  );

  const echoRecalculateAmount = useCallback(
    (goodsList: SaleBillDetailDTO[], freightAmount?: number) => {
      /** 运费收入 */
      const newFreightAmount = Number(freightAmount) || 0;

      /** 商品列表折后金额合计 */
      const sumAmount = goodsList.reduce((total, item) => {
        const { isChild, isGift, discountTotalAmount } = item;
        const newAmount = Number(discountTotalAmount) || 0;
        return total + (isChild || isGift ? 0 : newAmount);
      }, 0);

      /** 本单应收=折后金额合计值+运费收入 */
      const newDiscountTotalAmount = retainNumberTwoDecimal(
        sumAmount + newFreightAmount,
      );

      return {
        discountTotalAmount: newDiscountTotalAmount,
      };
    },
    [],
  );

  return {
    computeTotalAmount,
    computeTotalAmountByFreightAmount,
    computeArrears,
    echoRecalculateAmount,
  };
};
