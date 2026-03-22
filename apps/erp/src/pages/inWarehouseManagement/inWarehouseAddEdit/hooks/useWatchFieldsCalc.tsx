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
   * 本单应付-付款金额-使用预付款
   */
  const computeArrears = useCallback(
    (value?: number) => {
      const { discountTotalAmount, paymentAmount, advancePayment } =
        form.getFieldsValue();
      /**本单应付 */
      const newDiscountTotalAmount = value || discountTotalAmount || 0;
      /**付款金额 */
      const newPaymentAmount = paymentAmount || 0;
      /**使用预付款 */
      const newAdvancePayment = advancePayment || 0;

      const billArrears = retainNumberTwoDecimal(
        Number(newDiscountTotalAmount) -
          Number(newPaymentAmount) -
          Number(newAdvancePayment),
      );
      form.setFieldsValue({ billArrears });
    },
    [form],
  );

  /**商品明细变化-计算本单应付金额 */
  const computeTotalAmount = useCallback(
    (dataSource: CommonRecord[]) => {
      const discountTotalAmount = retainNumberTwoDecimal(
        dataSource?.reduce((pre, next) => {
          return next?.isChild
            ? pre
            : pre +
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
