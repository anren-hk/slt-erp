import { Form, type FormInstance } from '@slt/base-ui';
import {
  retainNumberTwoDecimal,
  correctNumPrecision,
  retainNumberFourDecimal,
} from '@slt/base-utils';
import type { SaleOrderDetailRequest } from '@slt/services';
import { useCallback, useEffect } from 'react';
import type { SalesOrderAddFormProps } from '../type';

export const usePreferentialAllocation = (
  form: FormInstance<SalesOrderAddFormProps>,
) => {
  const saleOrderFinanceRequest = Form.useWatch(
    'saleOrderFinanceRequest',
    form,
  );
  const saleOrderDetailRequests = Form.useWatch(
    'saleOrderDetailRequests',
    form,
  );

  const findCurrentIsLastNotGift = (
    saleOrderDetailRequests: SaleOrderDetailRequest[],
  ): number => {
    for (let i = saleOrderDetailRequests.length - 1; i >= 0; i--) {
      const request = saleOrderDetailRequests[i];
      if (
        !request.giftFlag &&
        Number(request.price || 0) > 0 &&
        Number(request.goodsNum || 0) > 0
      ) {
        return i;
      }
    }
    return -1;
  };

  const getLastPayAmount = useCallback(
    (
      saleOrderDetailRequests: SaleOrderDetailRequest[],
      finalDiscountAmount: number,
      wholeDiscountAmount: number,
    ) => {
      let total = 0;
      const lastIndex = findCurrentIsLastNotGift(saleOrderDetailRequests);
      saleOrderDetailRequests.map(
        (item: SaleOrderDetailRequest, index: number) => {
          const { giftFlag } = item;
          if (
            !giftFlag &&
            Number(item.originalPrice) > 0 &&
            Number(item.goodsNum) > 0
          ) {
            const rate = finalDiscountAmount
              ? correctNumPrecision(
                  (Number(item.originalPrice) *
                    Number(item.goodsNum || 0) *
                    Number(item.discountRate || 1)) /
                    finalDiscountAmount,
                )
              : 0;
            if (lastIndex !== index) {
              total += retainNumberTwoDecimal(
                (Number(wholeDiscountAmount) || 0) * (rate || 0),
              );
            }
          }
        },
      );
      return retainNumberTwoDecimal(wholeDiscountAmount - total);
    },
    [],
  );

  const setNewGoodsAmount = useCallback(
    (saleOrderDetailRequests: SaleOrderDetailRequest[]) => {
      if (!saleOrderDetailRequests) {
        return [];
      }

      const finalDiscountAmount = saleOrderDetailRequests.reduce(
        (total: number, item: SaleOrderDetailRequest) => {
          if (
            item.giftFlag ||
            Number(item?.originalPrice) <= 0 ||
            Number(item?.goodsNum) <= 0
          ) {
            return total;
          } else {
            return (total +=
              Number(item.originalPrice || 0) *
              Number(item.goodsNum || 0) *
              Number(item.discountRate || 1));
          }
        },
        0,
      );
      /***总优惠金额 */
      const { wholeDiscountAmount } = saleOrderFinanceRequest;
      let newSaleOrderDetailRequests = saleOrderDetailRequests ?? [];

      newSaleOrderDetailRequests = saleOrderDetailRequests?.map(
        (item: SaleOrderDetailRequest, index: number) => {
          /**只有拥有单价、数量且不是赠品的才能参与分摊**/
          const notJoinAllotPrice =
            item.giftFlag ||
            Number(item?.originalPrice || 0) <= 0 ||
            Number(item?.goodsNum || 0) <= 0;
          //单个原始价格占比,也就是优惠分摊的比例
          if (notJoinAllotPrice) {
            return {
              ...item,
              discountedAllocationAmount: 0,
            };
          } else {
            const rate = finalDiscountAmount
              ? correctNumPrecision(
                  (Number(item.originalPrice) *
                    Number(item.discountRate || 1) *
                    Number(item.goodsNum)) /
                    finalDiscountAmount,
                )
              : 0;
            const lastCalcRateAmount = getLastPayAmount(
              saleOrderDetailRequests,
              finalDiscountAmount,
              Number(wholeDiscountAmount) || 0,
            );
            const realGoodsAmountDiscounts = Number(
              findCurrentIsLastNotGift(saleOrderDetailRequests) === index
                ? lastCalcRateAmount
                : retainNumberTwoDecimal(
                    (Number(wholeDiscountAmount) || 0) * rate,
                  ),
            );
            const totalMount = retainNumberFourDecimal(
              Number(item.originalPrice || 0) *
                (Number(item.goodsNum) || 0) *
                Number(item.discountRate || 0) -
                (Number(realGoodsAmountDiscounts) || 0),
            );
            return {
              ...item,
              discountedAllocationAmount: Number(realGoodsAmountDiscounts) || 0,
              goodsAmount: totalMount,
              price:
                retainNumberFourDecimal(
                  Number(totalMount || 0) / Number(item.goodsNum || 0),
                ) || 0,
            };
          }
        },
      );
      return newSaleOrderDetailRequests;
    },
    [saleOrderFinanceRequest, getLastPayAmount],
  );

  const setNewDiscounts = useCallback(() => {
    form.setFieldsValue({
      saleOrderDetailRequests:
        setNewGoodsAmount(form.getFieldValue('saleOrderDetailRequests')) || [],
    });
  }, [form, setNewGoodsAmount]);

  useEffect(() => {
    if (
      Number(saleOrderFinanceRequest?.wholeDiscountAmount) >= 0 &&
      saleOrderDetailRequests?.length
    ) {
      const preferentialAllocation =
        setNewGoodsAmount(saleOrderDetailRequests) || [];
      form.setFieldsValue({
        saleOrderDetailRequests: preferentialAllocation,
      });
    }
  }, [saleOrderFinanceRequest?.wholeDiscountAmount]);

  return {
    setNewDiscounts,
  };
};
