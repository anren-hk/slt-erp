import { type FormInstance } from '@slt/base-ui';
import { useCallback } from 'react';
import { retainNumberTwoDecimal, type CommonRecord } from '@slt/base-utils';
import type { PurchaseBillWatchFieldsFormValues } from '@slt/services';

type Props = {
  form: FormInstance<PurchaseBillWatchFieldsFormValues>;
};

export const useWatchFieldsCalc = (props: Props) => {
  const { form } = props;

  /**计算本单欠款金额
   * 本单应付+收款金额
   */
  const computeArrears = useCallback(
    (totalValue?: number) => {
      const { discountTotalAmount, paymentAmount } = form.getFieldsValue();
      /**本单应付 */
      const newDiscountTotalAmount = totalValue || discountTotalAmount || 0;
      /**收款金额 */
      const newPaymentAmount = paymentAmount || 0;

      const billArrears = retainNumberTwoDecimal(
        Number(newDiscountTotalAmount) + Number(newPaymentAmount),
      );
      form.setFieldValue('billArrears', billArrears);
    },
    [form],
  );

  /**商品明细变化-计算本单应付金额 记为负数 */
  const computeTotalAmount = useCallback(
    <T extends CommonRecord>(dataSource: T[]) => {
      const discountTotalAmount = retainNumberTwoDecimal(
        dataSource?.reduce((pre, next) => {
          return next?.isChild
            ? pre
            : pre -
                (retainNumberTwoDecimal(Number(next?.discountTotalAmount)) ||
                  0);
        }, 0),
      );
      form.setFieldsValue({
        discountTotalAmount,
      });
      computeArrears(discountTotalAmount);
    },
    [computeArrears, form],
  );

  return {
    computeTotalAmount,
    computeArrears,
  };
};
