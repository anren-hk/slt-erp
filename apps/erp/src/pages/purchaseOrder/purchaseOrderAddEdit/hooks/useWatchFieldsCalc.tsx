import { type FormInstance } from '@slt/base-ui';
import { useCallback } from 'react';
import type { PurchaseBillDetailDTO } from '../../types';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import type { PurchaseBillWatchFieldsFormValues } from '@slt/services';

type Props = {
  form: FormInstance<PurchaseBillWatchFieldsFormValues>;
};

export const useWatchFieldsCalc = (props: Props) => {
  const { form } = props;

  // 计算本单欠款金额
  const computeArrears = useCallback(
    (totalValue?: number) => {
      const { discountTotalAmount, paymentAmount, advancePayment } =
        form.getFieldsValue();

      const newDiscountTotalAmount = totalValue || discountTotalAmount || 0;
      const newPaymentAmount = paymentAmount || 0;
      const newAdvancePayment = advancePayment || 0;

      const billArrears = retainNumberTwoDecimal(
        Number(newDiscountTotalAmount) -
          Number(newPaymentAmount) -
          Number(newAdvancePayment),
      );
      form.setFieldValue('billArrears', billArrears);
    },
    [form],
  );

  // 商品明细变化-计算本单应付金额
  const computeTotalAmount = useCallback(
    (dataSource: PurchaseBillDetailDTO[]) => {
      const discountTotalAmount = retainNumberTwoDecimal(
        dataSource?.reduce((pre, next) => {
          return next?.isChild
            ? pre
            : pre + (Number(next?.discountTotalAmount) || 0);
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
