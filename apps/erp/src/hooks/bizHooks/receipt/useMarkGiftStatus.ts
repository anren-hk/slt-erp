import { useCallback, useMemo } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import { BillTypeEnum } from '@slt/utils';

const initialAmount = {
  costAmount: 0,
  totalAmount: 0,
  discountCostAmount: 0,
  discountTotalAmount: 0,
};

type Props = {
  /**单据类型 */
  billType: BillTypeEnum;
  /**组合品与子商品关联字段 */
  parentFieldName: string;
};

/**计算标记赠品状态，适用于采购类、销售类单据；
 * 采购类：采购入库单、采购订单、采购退货单
 * 销售类：销售出库单、销售退货单
 */
export const useMarkGiftStatus = (props: Props) => {
  const { billType, parentFieldName } = props;

  /**【采购类单据】-计算标记赠品状态 */
  const computeMarkGiftStatusPurchase = useCallback(
    <T extends CommonRecord>(value: boolean, row: T, list: T[]) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const { uid, isBom, isChild } = row;
      let newList = [];

      if (isBom) {
        //组合品
        /**组合品以及组合品下的子商品*/
        newList = list.map((item) => {
          if (item.uid === uid || item[parentFieldName] === uid) {
            return {
              ...item,
              ...obj,
            };
          }
          return item;
        });
      } else {
        //单品、组合品--子商品
        newList = list.map((item) => {
          return item.uid === uid ? { ...item, ...obj } : item;
        });

        if (isChild) {
          //组合品id
          const parent_uid = row[parentFieldName as keyof typeof row];
          //所有组合品--子商品是否全部标记为赠品
          const isAllGift = newList
            ?.filter((item) => item[parentFieldName] === parent_uid)
            ?.every((item) => !!item.isGift);

          //判断组合品是否需要标记为赠品
          newList = list.map((item) => {
            return item.uid === parent_uid
              ? { ...item, ...obj, isGift: isAllGift }
              : item;
          });
        }
      }

      return newList;
    },
    [parentFieldName],
  );

  /**【销售类单据】-计算标记赠品状态 */
  const computeMarkGiftStatusSale = useCallback(
    <T extends CommonRecord>(value: boolean, row: T, list: T[]) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const { uid, isBom } = row;
      let newList = [];

      if (isBom) {
        //组合品
        /**组合品以及(组合品下的子商品,并且子商品分摊比例大于0的)*/
        newList = list.map((item) => {
          if (
            item.uid === uid ||
            (item[parentFieldName] === uid && !!item.ratio)
          ) {
            return {
              ...item,
              ...obj,
            };
          }
          return item;
        });
      } else {
        //单品
        newList = list.map((item) => {
          return item.uid === uid ? { ...item, ...obj } : item;
        });
      }

      return newList;
    },
    [parentFieldName],
  );

  const computeMarkGiftStatus = useMemo(
    () =>
      [BillTypeEnum.销售出库单, BillTypeEnum.销售退货单].includes(billType)
        ? computeMarkGiftStatusSale
        : computeMarkGiftStatusPurchase,
    [billType, computeMarkGiftStatusPurchase, computeMarkGiftStatusSale],
  );

  return {
    computeMarkGiftStatus,
  };
};
