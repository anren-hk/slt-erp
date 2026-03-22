import {
  correctNumPrecision,
  retainNumberTwoDecimal,
  retainNumberFourDecimal,
} from '@slt/base-utils';
import { useCalculationFormula } from './useCalculationFormula';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';

type Props = {
  /**组合品与子商品关联字段 */
  parentFieldName: string;
};

/**【销售类单据】计算优惠分摊金额：销售出库单、销售退货单*/
export const useCalculationDiscountAmount = (props: Props) => {
  const { parentFieldName } = props;

  const {
    computeDiscountTotalAmountByCostAmount,
    computeTaxDiscountCostAmount,
    computeTaxDiscountTotalAmount,
    computeTaxAmount,
    computeDiscountCostAmountByCostAmount,
    computeCostByTotalAmount,
    computeSubGoodsAmountByRatio,
  } = useCalculationFormula();

  /**计算优惠分摊金额、以及剩余待分摊金额 */
  const calcDiscountAmountCommon = <T extends SaleBillDetailDTO>(obj: {
    /**折后金额 */
    discountTotalAmount: number;
    /**折后总金额 */
    discountTotalAmountAll: number;
    /**总的优惠分摊金额 */
    apportionAmount: number;
    /**当前商品uid */
    uid: string;
    /**最后一个折后金额非0的商品，且不是子商品（处理尾差）
     *优惠分摊金额=优惠总额-已分配金额
     */
    lastItem?: T;
    /**当前剩余优惠分摊金额 */
    resetApportionAmount: number;
  }) => {
    const {
      discountTotalAmount, //当前折后金额
      discountTotalAmountAll, //折后总金额
      apportionAmount, //总的优惠分摊金额
      uid,
      lastItem,
      resetApportionAmount,
    } = obj;

    let newResetApportionAmount = resetApportionAmount;

    //折后金额占总折后金额比例
    const amountRatio =
      discountTotalAmountAll > 0
        ? correctNumPrecision(
            Number(discountTotalAmount) / Number(discountTotalAmountAll) || 0,
          )
        : 0;
    //根据比例计算优惠分摊金额
    let newDiscountAmount = retainNumberTwoDecimal(
      Number(apportionAmount) * Number(amountRatio) || 0,
    );

    //处理尾差-如果是最后一个折后金额非0的商品，且不是子商品,那么优惠分摊金额=优惠总额-已分配金额
    if (lastItem?.uid === uid) {
      newDiscountAmount = resetApportionAmount;
    } else {
      //更新剩余分摊金额
      newResetApportionAmount = retainNumberTwoDecimal(
        Number(resetApportionAmount) - Number(newDiscountAmount),
      );
    }

    return {
      newDiscountAmount,
      newResetApportionAmount,
    };
  };

  /**
   *根据折后金额计算优惠分摊金额，注：处理尾差
   *根据优惠分摊金额再重算折后金额、折后单价
   */
  const batchCalcDiscountAmount = <T extends SaleBillDetailDTO>(
    apportionAmount: number,
    dataSource: T[],
  ) => {
    /** 折后(含税)总金额(不含优惠分摊) */
    const discountTotalAmountAll = retainNumberFourDecimal(
      dataSource?.reduce((pre, next) => {
        const { costAmount = 0, saleQty = 1, discount = 1 } = next;
        const discountTotalAmount =
          computeDiscountTotalAmountByCostAmount(
            costAmount,
            saleQty,
            discount,
            0,
            false,
          ) || 0;
        return next?.isChild ? pre : pre + discountTotalAmount;
      }, 0),
    );

    /** 最后一个折后(含税)金额非0的商品，且不是子商品、也不是赠品(注意处理尾差) */
    const lastItem = dataSource.findLast((item) => {
      const { discountTotalAmount } = item;
      const originDiscountTotalAmount = discountTotalAmount || 0;
      return originDiscountTotalAmount > 0 && !item.isChild && !item.isGift;
    });

    /** 剩余分摊金额 */
    let resetApportionAmount = apportionAmount;

    const newList: T[] = [];
    dataSource.forEach((item) => {
      const {
        uid,
        isBom,
        isChild,
        costAmount = 0,
        saleQty = 1,
        discount,
        tax,
      } = item;

      /** ======处理组合品、单品====== */
      if (isBom || !isChild) {
        let newItem = { ...item, discountAmount: 0 };

        /** 折后金额=折前单价*数量*折扣---不含优惠*/
        const originDiscountTotalAmount =
          computeDiscountTotalAmountByCostAmount(
            costAmount,
            saleQty,
            discount,
            0,
            false,
          ) || 0;

        /** 计算分摊金额 */
        const {
          newDiscountAmount: parentNewDiscountAmount,
          newResetApportionAmount,
        } = calcDiscountAmountCommon({
          discountTotalAmount: originDiscountTotalAmount,
          discountTotalAmountAll,
          apportionAmount,
          uid,
          lastItem,
          resetApportionAmount,
        });
        resetApportionAmount = newResetApportionAmount;

        /** 折后金额=折前单价*数量*折扣-优惠分摊 */
        const newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          costAmount,
          saleQty,
          discount,
          parentNewDiscountAmount,
          false,
        );

        /** 折后单价=(折前单价*数量*折扣-优惠分摊)/数量 */
        const newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          costAmount,
          saleQty,
          discount,
          parentNewDiscountAmount,
        );

        /** 折后不含税单价 */
        const newTaxDiscountCostAmount = computeTaxDiscountCostAmount(
          newDiscountCostAmount,
          tax,
        );

        /** 折后不含税金额 */
        const newTaxDiscountTotalAmount = computeTaxDiscountTotalAmount(
          newTaxDiscountCostAmount,
          saleQty,
          tax,
          newDiscountTotalAmount,
        );

        /** 税额 */
        const newTaxAmount = computeTaxAmount(
          newDiscountTotalAmount,
          newTaxDiscountTotalAmount,
        );

        newItem = {
          ...newItem,
          /** 折后单价 */
          discountCostAmount: retainNumberFourDecimal(
            Number(newDiscountCostAmount),
          ),
          /** 折后金额 */
          discountTotalAmount: retainNumberFourDecimal(
            Number(newDiscountTotalAmount) || 0,
          ),
          /** 优惠分摊 */
          discountAmount: retainNumberTwoDecimal(
            Number(parentNewDiscountAmount) || 0,
          ),
          /** 折后不含税单价 */
          taxDiscountCostAmount: retainNumberFourDecimal(
            Number(newTaxDiscountCostAmount),
          ),
          /** 折后不含税金额 */
          taxDiscountTotalAmount: retainNumberTwoDecimal(
            Number(newTaxDiscountTotalAmount),
          ),
          /** 税额 */
          taxAmount: retainNumberTwoDecimal(Number(newTaxAmount)),
        };

        if (isBom) {
          /** ======如果是组合品，还需处理他的子商品======
           * 组合品后面的一定是他的子商品
           */
          const parentItem = { ...newItem };

          /** 组合品-折后金额 */
          const parentDiscountTotalAmount = parentItem.discountTotalAmount || 0;

          /** 组合品所有的子商品 */
          const subRows = dataSource.filter(
            (item) => item[parentFieldName] === uid,
          );

          /** 子商品中最后一个折后金额非0的商品(处理尾差) */
          const lastItem = subRows.findLast((item) => {
            const { costAmount = 0, saleQty = 1, discount } = item;
            /** 当前商品的折后金额=折前单价*数量*折扣 (不含优惠分摊) */
            const originDiscountTotalAmount =
              computeDiscountTotalAmountByCostAmount(
                costAmount,
                saleQty,
                discount,
              ) || 0;
            return originDiscountTotalAmount > 0;
          });

          /** 剩余优惠分摊金额 */
          let restDiscountAmount = parentNewDiscountAmount;
          /** 剩余折后金额 */
          let restDiscountTotalAmount = parentDiscountTotalAmount;

          const newSubRows = subRows.map((item) => {
            const { uid, saleQty = 1, tax: subTax, ratio } = item;

            const newSubItem = { ...item, discountAmount: 0 };

            /** 子商品-折后金额=组合品折后金额*分摊比例
             * * 最后一个子商品处理尾差
             */
            let newDiscountTotalAmount =
              computeSubGoodsAmountByRatio(parentDiscountTotalAmount, ratio) ||
              0;
            /** 子商品-优惠分摊=组合品优惠分摊金额*分摊比例
             * * 最后一个子商品处理尾差
             */
            let newDiscountAmount =
              computeSubGoodsAmountByRatio(parentNewDiscountAmount, ratio) || 0;

            if (lastItem?.uid === uid) {
              // 最后一个非赠品且分摊比例>0的子商品，金额直接使用剩余待分摊的金额
              newDiscountTotalAmount = restDiscountTotalAmount;
              newDiscountAmount = restDiscountAmount;
            } else {
              restDiscountTotalAmount = retainNumberTwoDecimal(
                Number(restDiscountTotalAmount) -
                  Number(newDiscountTotalAmount),
              );
              restDiscountAmount = retainNumberTwoDecimal(
                Number(restDiscountAmount) - Number(newDiscountAmount),
              );
            }

            /** 子商品-折后单价=折后金额/数量 */
            const newDiscountCostAmount = computeCostByTotalAmount(
              newDiscountTotalAmount,
              saleQty,
            );

            /** 子商品--折后不含税单价 */
            const newTaxDiscountCostAmount = computeTaxDiscountCostAmount(
              newDiscountCostAmount,
              subTax,
            );

            /** 子商品--折后不含税金额 */
            const newTaxDiscountTotalAmount = computeTaxDiscountTotalAmount(
              newTaxDiscountCostAmount,
              saleQty,
              subTax,
              newDiscountTotalAmount,
            );

            /** 子商品--税额 */
            const newTaxAmount = computeTaxAmount(
              newDiscountTotalAmount,
              newTaxDiscountTotalAmount,
            );

            return {
              ...newSubItem,
              /** 折后单价 */
              discountCostAmount: newDiscountCostAmount,
              /** 折后金额 */
              discountTotalAmount: newDiscountTotalAmount,
              /** 优惠分摊 */
              discountAmount: newDiscountAmount,
              /** 折后不含税单价 */
              taxDiscountCostAmount: retainNumberFourDecimal(
                Number(newTaxDiscountCostAmount),
              ),
              /** 折后不含税金额 */
              taxDiscountTotalAmount: retainNumberTwoDecimal(
                Number(newTaxDiscountTotalAmount),
              ),
              /** 税额 */
              taxAmount: retainNumberTwoDecimal(Number(newTaxAmount)),
            } as T;
          });

          // -------计算子商品的数据后，要重算组合品的折后不含税单价金额和税额-------
          /** 组合品-折后不含税金额=子商品的折后不含税金额之和 */
          const newParentTaxDiscountTotalAmount = retainNumberTwoDecimal(
            newSubRows.reduce((total, { taxDiscountTotalAmount }) => {
              return total + (Number(taxDiscountTotalAmount) || 0);
            }, 0),
          );

          /** 组合品-折后不含税单价=折后不含税金额/数量 */
          const newParentTaxDiscountCostAmount = computeCostByTotalAmount(
            newParentTaxDiscountTotalAmount,
            parentItem?.saleQty,
          );

          /** 组合品-税额 */
          const newParentTaxAmount = computeTaxAmount(
            parentItem?.discountTotalAmount || 0,
            newParentTaxDiscountTotalAmount,
          );

          const newParentItem = {
            ...parentItem,
            taxDiscountTotalAmount: newParentTaxDiscountTotalAmount,
            taxDiscountCostAmount: newParentTaxDiscountCostAmount,
            taxAmount: newParentTaxAmount,
          };

          newList.push(newParentItem, ...newSubRows);
        } else if (!isChild) {
          // 单品
          newList.push(newItem);
        }
      }
    });
    return newList;
  };

  return {
    batchCalcDiscountAmount,
  };
};
