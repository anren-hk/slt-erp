import { type FormInstance } from '@slt/base-ui';
import { useCallback } from 'react';
import type { SaleBillDetailDTO, SalesReturnedFormFields } from '../../types';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import type { SaleReturnBillDetailDTO } from '@slt/services';

type Props = {
  form: FormInstance<SalesReturnedFormFields>;
};

export const useWatchFieldsCalc = (props: Props) => {
  const { form } = props;

  /** 本单应收金额=-(表尾商品折后金额合计+退运费收入) */
  const computeArrears = useCallback(
    ({
      sumAmount,
      returnAmount,
      payAmount,
    }: {
      /** 折后金额合计 */
      sumAmount: number;
      /** 退运费收入 */
      returnAmount?: number;
      /** 付款金额 */
      payAmount?: number;
    }) => {
      const { returnFreightIncomeAmount, payableAmount } = form.getFieldsValue(
        true,
      ) as SalesReturnedFormFields;

      /** 退运费金额 */
      const newReturnFreightIncomeAmount =
        returnAmount || returnFreightIncomeAmount || 0;

      /** 付款金额 */
      const newPayableAmount = Number(payAmount || payableAmount) || 0;

      /** 本单应收金额 */
      const newDiscountTotalAmount = -retainNumberTwoDecimal(
        Number(sumAmount) + Number(newReturnFreightIncomeAmount),
      );

      /** 本单欠款=本单应收+付款金额 */
      const newPayableArrears = retainNumberTwoDecimal(
        newDiscountTotalAmount + newPayableAmount,
      );

      form.setFieldsValue({
        payableArrears: newPayableArrears,
        discountTotalAmount: newDiscountTotalAmount,
      });
    },
    [form],
  );

  /** 商品明细变化计算本单应收金额、优惠金额、本单欠款 */
  const computeTotalAmount = useCallback(
    (dataSource: SaleReturnBillDetailDTO[]) => {
      const { returnFreightIncomeAmount, payableAmount } = form.getFieldsValue(
        true,
      ) as SalesReturnedFormFields;

      /** 本单应收=-(退运费收入+折后金额合计) */
      let newDiscountTotalAmount = Number(returnFreightIncomeAmount) || 0;

      /** 优惠金额 */
      let newDiscountAmount = 0;

      dataSource?.forEach((item) => {
        const { isChild, discountTotalAmount = 0, discountAmount = 0 } = item;
        if (!isChild) {
          newDiscountTotalAmount =
            newDiscountTotalAmount +
            retainNumberTwoDecimal(Number(discountTotalAmount));
          newDiscountAmount =
            newDiscountAmount + retainNumberTwoDecimal(Number(discountAmount));
        }
      }, 0);

      newDiscountTotalAmount = -newDiscountTotalAmount;

      /** 本单欠款=本单应收+付款金额 */
      const newPayableArrears = retainNumberTwoDecimal(
        newDiscountTotalAmount + Number(payableAmount),
      );

      form.setFieldsValue({
        discountTotalAmount: retainNumberTwoDecimal(newDiscountTotalAmount),
        payableArrears: newPayableArrears,
        discountAmount: retainNumberTwoDecimal(newDiscountAmount),
      });
    },
    [form],
  );

  const echoRecalculateAmount = useCallback(
    (
      /** 商品信息 */
      goodsList: SaleBillDetailDTO[],
      /** 退运费收入 */
      returnAmount?: number,
      /** 付款金额 */
      payAmount?: number,
    ) => {
      /** 商品列表折后金额合计 */
      const sumAmount = goodsList.reduce((total, item) => {
        const { isChild, isGift, discountTotalAmount } = item;
        const newAmount = Number(discountTotalAmount) || 0;
        return total + (isChild || isGift ? 0 : newAmount);
      }, 0);

      /** 退运费收入 */
      const returnFreightIncomeAmount = Number(returnAmount) || 0;

      /** 付款金额 */
      const newPayableAmount = Number(payAmount) || 0;

      /** 本单应收金额 */
      const newDiscountTotalAmount = -retainNumberTwoDecimal(
        sumAmount + returnFreightIncomeAmount,
      );

      /** 本单欠款 */
      const newPayableArrears = retainNumberTwoDecimal(
        newDiscountTotalAmount + newPayableAmount,
      );

      return {
        discountTotalAmount: newDiscountTotalAmount,
        payableArrears: newPayableArrears,
      };
    },
    [],
  );

  return {
    computeTotalAmount,
    computeArrears,
    echoRecalculateAmount,
  };
};
