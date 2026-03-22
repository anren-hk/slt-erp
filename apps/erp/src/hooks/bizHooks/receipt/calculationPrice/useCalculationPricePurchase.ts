import type { PurchaseBillDetailDTO } from '@/pages/purchaseOrder/types';
import {
  retainNumberFourDecimalV2,
  retainNumberSixDecimal,
  retainNumberTwoDecimal,
  retainNumberTwoDecimalV2,
  type CommonRecord,
} from '@slt/base-utils';
import type { PriceCalculateType } from '@slt/biz-ui';
import { BillGetCalculatePriceType, batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice,
  type PurchaseBillGoodsDTO,
} from '@slt/services';
import {
  BillTypeEnum,
  DEFAULT_AMOUNT,
  DEFAULT_COUNT,
  isValidNumber,
  NO_GLOBAL_COST_AUTH_TEXT,
} from '@slt/utils';
import { cloneDeep, isNil } from 'lodash-es';
import { useCallback } from 'react';
import type {
  CalculationPriceProps,
  PurchaseBillSummaryDataType,
} from '../types';
import { useCalculationFormula } from './useCalculationFormula';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

/**【采购类单据】计算逻辑：采购入库单、采购退货单、采购订单;
 * 1、单品改变时重算逻辑；
 * 2、组合品改变时重算逻辑，还需重算子商品金额；
 * 3、组合品--子商品改变时重算逻辑，还需重算组合品金额；
 */
export const useCalculationPricePurchase = (props: CalculationPriceProps) => {
  const { billType, parentFieldName, openTaxRate = false } = props;

  const { getSharedRevealWhileEditing } = useCostAuthContext();

  /**是否是采购订单 */
  const isPurchaseOrder = billType === BillTypeEnum['采购订单'];

  const { mutate: mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice } =
    useMutation(basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice);

  const {
    computeBoxNum,
    computePartNum,
    computeAllWeight,
    computeTotalByCostAmount,
    computeQuantity,
    computeDiscountCostAmountByCostAmount,
    computeDiscountTotalAmountByCostAmount,
    computeDiscountByDiscountTotalAmount,
    computeSubGoodsAmountByRatio,
    computeTaxAmount,
    computeCostByTotalAmount,
    computeDiscountByDiscountCostAmount,
    computeCostAmount,
    computeTotalAmountByDiscountTotalAmount,
    computeTaxPriceByDiscountCostAmount,
  } = useCalculationFormula();

  /** 根据折前(含税)单价重算
   * * 这里的单价、折扣、数量、税率[开启管税]需要是最新的值
   * * 计算顺序：折前(含税)金额、折后(含税)金额、折后(含税)单价、折后不含税单价[开启管税]、折后不含税金额[开启管税]、税额[开启管税]
   */
  const calcGoodsPriceByCostAmount = useCallback(
    <T extends PurchaseBillDetailDTO>(item: T) => {
      const {
        purchaseQty, // 数量
        discount, // 折扣
        costAmount, // 折前(含税)单价
        tax, // 税率
        isBom, // 是否是组合品
      } = item;

      /** 税率(组合品税率默认为0) */
      const newTax = isBom ? 0 : tax;

      /** 折前(含税)金额 */
      const newTotalAmount = computeTotalByCostAmount(costAmount, purchaseQty);

      /** 折后(含税)金额 */
      const newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
        costAmount,
        purchaseQty,
        discount,
      );

      /** 折后(含税)单价 */
      const newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
        costAmount,
        purchaseQty,
        discount,
      );

      /** 折后不含税单价 */
      let newTaxDiscountCostAmount: number | undefined;
      /** 折后不含税金额 */
      let newTaxDiscountTotalAmount: number | undefined;
      /** 税额 */
      let newTaxAmount: number | undefined;

      if (openTaxRate) {
        // 开启管税
        const result = computeTaxPriceByDiscountCostAmount(
          newDiscountCostAmount,
          newTax,
          purchaseQty,
          newDiscountTotalAmount,
        );

        newTaxDiscountCostAmount = result.taxDiscountCostAmount;
        newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
        newTaxAmount = result.taxAmount;
      }

      return {
        /** 折前(含税)金额 */
        totalAmount: newTotalAmount,
        /** 折后(含税)单价 */
        discountCostAmount: newDiscountCostAmount,
        /** 折后(含税)金额 */
        discountTotalAmount: newDiscountTotalAmount,
        ...(openTaxRate
          ? {
              /** 折后不含税单价 */
              taxDiscountCostAmount: newTaxDiscountCostAmount,
              /** 折后不含税金额 */
              taxDiscountTotalAmount: newTaxDiscountTotalAmount,
              /** 税额 */
              taxAmount: newTaxAmount,
            }
          : {}),
      };
    },
    [
      computeDiscountCostAmountByCostAmount,
      computeDiscountTotalAmountByCostAmount,
      computeTaxPriceByDiscountCostAmount,
      computeTotalByCostAmount,
      openTaxRate,
    ],
  );

  /** 单品改变时重算逻辑 */
  const calcSingleGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(row: T, changed: CommonRecord): T[] => {
      /** 采购订单特有字段 */
      const extraParams = isPurchaseOrder
        ? {
            remainingQty: Math.max(
              0,
              Number((row.purchaseQty || 0) - (row.receivedQty || 0)) || 0,
            ),
          }
        : {};

      const {
        purchaseQty, // 数量
        discount, // 折扣

        costAmount, // 折前(含税)单价
        totalAmount, // 折前(含税)金额
        discountCostAmount, // 折后(含税)单价
        discountTotalAmount, // 折后(含税)金额

        taxDiscountCostAmount, // 折后不含税单价
        taxDiscountTotalAmount, // 折后不含税金额
        tax, // 税率
        taxAmount, // 税额
        weight, //重量
        totalWeight, //总重量
        boxSpecs, //箱规
      } = row;

      /** 折扣 */
      let newDiscount = discount;
      /** 折前(含税)单价 */
      let newCostAmount = costAmount;
      /** 折前(含税)金额 */
      let newTotalAmount = totalAmount;
      /** 折后(含税)单价 */
      let newDiscountCostAmount = discountCostAmount;
      /** 折后(含税)金额 */
      let newDiscountTotalAmount = discountTotalAmount;

      /** 折后不含税单价 */
      let newTaxDiscountCostAmount: number | undefined;
      /** 折后不含税金额 */
      let newTaxDiscountTotalAmount: number | undefined;
      /** 税率 */
      let newTax: number | undefined;
      /** 税额 */
      let newTaxAmount: number | undefined;

      if (openTaxRate) {
        // 开启管税
        newTaxDiscountCostAmount = taxDiscountCostAmount;
        newTaxDiscountTotalAmount = taxDiscountTotalAmount;
        newTax = tax;
        newTaxAmount = taxAmount;
      }
      /**总重量 */
      let newAllWeight = totalWeight;

      if ('costAmount' in changed || 'purchaseQty' in changed) {
        // --------------------折前单价、数量变化--------------------
        const result = calcGoodsPriceByCostAmount(row);

        // 折前(含税)金额
        newTotalAmount = result.totalAmount;
        // 折后(含税)金额
        newDiscountTotalAmount = result.discountTotalAmount;
        // 折后(含税)单价
        newDiscountCostAmount = result.discountCostAmount;

        if (openTaxRate) {
          // 开启管税

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }

        /**总重量 */
        newAllWeight = computeAllWeight(purchaseQty, weight);
      } else if ('totalAmount' in changed) {
        // --------------------折前(含税)金额变化--------------------
        newTotalAmount = totalAmount;

        // 折前(含税)单价
        newCostAmount = computeCostByTotalAmount(newTotalAmount, purchaseQty);
        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          newCostAmount,
          purchaseQty,
          newDiscount,
        );
        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          purchaseQty,
          newDiscount,
        );

        if (openTaxRate) {
          // 开启管税
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            purchaseQty,
            newDiscountTotalAmount,
          );

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('discount' in changed) {
        // --------------------折扣变化--------------------
        newDiscount = discount;

        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          newCostAmount,
          purchaseQty,
          newDiscount,
        );
        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          purchaseQty,
          newDiscount,
        );

        if (openTaxRate) {
          // 开启管税
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            purchaseQty,
            newDiscountTotalAmount,
          );

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('discountCostAmount' in changed) {
        // --------------------折后(含税)单价变化--------------------
        newDiscountCostAmount = discountCostAmount;

        // 折后(含税)金额
        newDiscountTotalAmount = computeTotalByCostAmount(
          newDiscountCostAmount,
          purchaseQty,
        );
        // 折扣
        newDiscount = computeDiscountByDiscountCostAmount(
          newDiscountCostAmount,
          purchaseQty,
          newTotalAmount,
        );

        if (openTaxRate) {
          // 开启管税
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            purchaseQty,
            newDiscountTotalAmount,
          );

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('discountTotalAmount' in changed) {
        // --------------------折后(含税)金额变化--------------------
        newDiscountTotalAmount = discountTotalAmount;

        if (!isValidNumber(newCostAmount) || Number(newCostAmount) === 0) {
          /** ------折前(含税)单价为0或为空------ */

          // 折后(含税)单价=折后(含税)金额/数量
          newDiscountCostAmount = computeCostByTotalAmount(
            newDiscountTotalAmount,
            purchaseQty,
          );

          // 折前(含税)单价=折后金额/数量/折扣
          newCostAmount = computeCostAmount(
            newDiscountTotalAmount,
            purchaseQty,
            newDiscount,
          );

          // 折前(含税)金额=(折后金额/数量/折扣)*数量
          newTotalAmount = computeTotalAmountByDiscountTotalAmount(
            newDiscountTotalAmount,
            newDiscount,
          );
        } else {
          /** ------折前(含税)单价为有效值------ */

          // 折扣(保留8位小数用于计算折后单价)
          newDiscount = computeDiscountByDiscountTotalAmount(
            newDiscountTotalAmount,
            newTotalAmount,
            0,
            false,
          );

          // 折后(含税)单价
          newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
            newCostAmount,
            purchaseQty,
            newDiscount,
          );
        }

        if (openTaxRate) {
          // 开启管税
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            purchaseQty,
            newDiscountTotalAmount,
          );

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('tax' in changed && openTaxRate) {
        // --------------------开启管税时 税率变化--------------------
        newTax = tax;

        const result = computeTaxPriceByDiscountCostAmount(
          newDiscountCostAmount,
          newTax,
          purchaseQty,
          newDiscountTotalAmount,
        );

        // 折后不含税单价
        newTaxDiscountCostAmount = result.taxDiscountCostAmount;
        // 折后不含税金额
        newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
        // 税额
        newTaxAmount = result.taxAmount;
      }

      const boxNum = computeBoxNum(purchaseQty, boxSpecs);
      const partNum = computePartNum(purchaseQty, boxSpecs);
      return [
        {
          ...row,
          totalWeight: newAllWeight,
          costAmount: newCostAmount, // 折前(含税)单价
          totalAmount: newTotalAmount, // 折前(含税)金额
          discountCostAmount: newDiscountCostAmount, // 折后(含税)单价
          discountTotalAmount: newDiscountTotalAmount, // 折后(含税)金额
          discount:
            !isNil(newDiscount) && !isNaN(Number(newDiscount))
              ? retainNumberTwoDecimal(Number(newDiscount))
              : newDiscount, // 折扣
          ...(openTaxRate
            ? {
                taxDiscountCostAmount: newTaxDiscountCostAmount, // 折后不含税单价
                taxDiscountTotalAmount: newTaxDiscountTotalAmount, // 折后不含税金额
                tax: newTax, // 税率
                taxAmount: newTaxAmount, // 税额
              }
            : {}),
          ...extraParams,
          boxNum,
          partNum,
        },
      ];
    },
    [
      isPurchaseOrder,
      computeBoxNum,
      computePartNum,
      openTaxRate,
      calcGoodsPriceByCostAmount,
      computeAllWeight,
      computeCostByTotalAmount,
      computeDiscountTotalAmountByCostAmount,
      computeDiscountCostAmountByCostAmount,
      computeTaxPriceByDiscountCostAmount,
      computeTotalByCostAmount,
      computeDiscountByDiscountCostAmount,
      computeCostAmount,
      computeTotalAmountByDiscountTotalAmount,
      computeDiscountByDiscountTotalAmount,
    ],
  );

  /** 根据所有子商品计算组合品金额
   * @param purchaseQty 数量
   * @param subGoodsList 子商品数组
   * @description 开启管税时, 组合品税率不允许修改, 不参与计算
   */
  const calcBomGoodsPriceBySub = useCallback(
    <T extends PurchaseBillDetailDTO>(purchaseQty = 0, subGoodsList: T[]) => {
      /** 组合品-折前(含税)金额=子商品折前(含税)金额[保留2位小数]之和 */
      const newTotalAmount = retainNumberTwoDecimal(
        subGoodsList?.reduce((pre, next) => {
          return pre + retainNumberTwoDecimal(Number(next?.totalAmount || 0));
        }, 0),
      );

      /** 组合品-折后(含税)金额=子商品折后(含税)金额[保留2位小数]之和 */
      const newDiscountTotalAmount = retainNumberTwoDecimal(
        subGoodsList?.reduce((pre, next) => {
          return (
            pre + retainNumberTwoDecimal(Number(next?.discountTotalAmount || 0))
          );
        }, 0),
      );

      /** 组合品-折扣(组合品主商品的折扣不参与计算了，保留2位小数) */
      const newDiscount = computeDiscountByDiscountTotalAmount(
        newDiscountTotalAmount,
        newTotalAmount,
      );

      /** 组合品-折前(含税)单价 */
      const newCostAmount = computeCostByTotalAmount(
        newTotalAmount,
        purchaseQty,
      );

      /** 组合品-折后(含税)单价=折后(含税)金额/数量(组合品主商品的折后单价还是原来的计算逻辑) */
      const newDiscountCostAmount = computeCostByTotalAmount(
        newDiscountTotalAmount,
        purchaseQty,
      );

      /** 组合品-折后不含税金额 */
      let newTaxDiscountTotalAmount: number | undefined;
      /** 组合品-折后不含税单价 */
      let newTaxDiscountCostAmount: number | undefined;
      /** 组合品-税额 */
      let newTaxAmount: number | undefined;
      if (openTaxRate) {
        // 开启管税

        // 折后不含税金额=子商品折后不含税金额(四舍五入保留2位小数)之和
        newTaxDiscountTotalAmount = retainNumberTwoDecimal(
          subGoodsList?.reduce((pre, next) => {
            return (
              pre +
              retainNumberTwoDecimal(Number(next?.taxDiscountTotalAmount || 0))
            );
          }, 0),
        );
        // 折后不含税单价=(2位小数)折后不含税金额/数量
        newTaxDiscountCostAmount = computeCostByTotalAmount(
          newTaxDiscountTotalAmount,
          purchaseQty,
        );
        // 税额=(2位小数)折后含税金额-折后不含税金额
        newTaxAmount = computeTaxAmount(
          newDiscountTotalAmount,
          newTaxDiscountTotalAmount,
        );
      }

      /** 采购订单特有字段 */
      let extraParams: { receivedQty?: number; remainingQty?: number } = {};
      if (isPurchaseOrder) {
        const receivedQty = retainNumberTwoDecimal(
          subGoodsList?.reduce(
            (pre, next) => pre + Number(next?.receivedQty || 0),
            0,
          ),
        );
        const remainingQty = Math.max(0, purchaseQty - receivedQty);
        extraParams = { receivedQty, remainingQty };
      }

      return {
        /** 折前(含税)单价 */
        costAmount: newCostAmount,
        /** 折前(含税)金额 */
        totalAmount: newTotalAmount,
        /** 折扣 */
        discount: newDiscount,
        /** 折后(含税)单价 */
        discountCostAmount: newDiscountCostAmount,
        /** 折后(含税)金额 */
        discountTotalAmount: newDiscountTotalAmount,
        ...(openTaxRate
          ? {
              /** 折后不含税单价 */
              taxDiscountCostAmount: newTaxDiscountCostAmount,
              /** 折后不含税金额 */
              taxDiscountTotalAmount: newTaxDiscountTotalAmount,
              /** 税额 */
              taxAmount: newTaxAmount,
            }
          : {}),
        ...extraParams,
      };
    },
    [
      computeDiscountByDiscountTotalAmount,
      computeCostByTotalAmount,
      openTaxRate,
      isPurchaseOrder,
      computeTaxAmount,
    ],
  );

  /**
   * 组合品改变时重算逻辑，注：组合品只支持修改数量
   * * 先重算所有子商品
   * * 再重算组合品
   */
  const calcBomGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(parentRow: T, list: T[]): T[] => {
      /** 组合品下的子商品 */

      const subRows = list.filter(
        (item) => item[parentFieldName as keyof typeof item] === parentRow?.uid,
      );

      /** --------------------重算所有子商品数量、单价、金额、税额[开启管税]-------------------- */
      const newSubRows = subRows?.map((item) => {
        const { originQuality = 1, receivedQty } = item;

        /** 子商品-商品数量 */
        const newPurchaseQty = computeQuantity(
          parentRow?.purchaseQty,
          originQuality,
        );

        const diff = Number((newPurchaseQty || 0) - (receivedQty || 0)) || 0;
        /** 采购订单特有字段 */
        const extraParams = isPurchaseOrder
          ? { remainingQty: Math.max(0, diff) }
          : {};

        const result = calcGoodsPriceByCostAmount({
          ...item,
          purchaseQty: newPurchaseQty,
        });
        const boxNum = computeBoxNum(parentRow?.purchaseQty, item?.boxSpecs);
        const partNum = computePartNum(parentRow?.purchaseQty, item?.boxSpecs);

        return {
          ...item,
          /** 子商品-数量 */
          purchaseQty: newPurchaseQty,
          /** 子商品-折前(含税)金额 */
          totalAmount: result.totalAmount,
          /** 子商品-折后(含税)单价 */
          discountCostAmount: result.discountCostAmount,
          /** 子商品-折后(含税)金额 */
          discountTotalAmount: result.discountTotalAmount,
          ...(openTaxRate
            ? {
                /** 子商品-折后不含税单价 */
                taxDiscountCostAmount: result.taxDiscountCostAmount,
                /** 子商品-折后不含税金额 */
                taxDiscountTotalAmount: result.taxDiscountTotalAmount,
                /** 子商品-税额 */
                taxAmount: result.taxAmount,
              }
            : {}),
          ...extraParams,
          totalWeight:
            !isNil(parentRow?.purchaseQty) && !isNil(item?.weight)
              ? retainNumberSixDecimal(
                  Number(parentRow?.purchaseQty) * Number(item?.weight),
                )
              : undefined,
          boxNum,
          partNum,
        };
      });

      /** --------------------重算组合品数量、单价、金额、税额[开启管税]-------------------- */
      const { receivedQty, remainingQty, ...rest } = calcBomGoodsPriceBySub(
        parentRow?.purchaseQty,
        newSubRows,
      );

      const newParentRow = {
        ...parentRow,
        ...rest,
        totalWeight:
          !isNil(parentRow?.purchaseQty) && !isNil(parentRow?.weight)
            ? retainNumberSixDecimal(
                Number(parentRow?.purchaseQty) * Number(parentRow?.weight),
              )
            : undefined,

        ...(isPurchaseOrder ? { receivedQty, remainingQty } : {}), // 采购订单特有字段
      };

      return [newParentRow, ...newSubRows];
    },
    [
      calcBomGoodsPriceBySub,
      computeBoxNum,
      calcGoodsPriceByCostAmount,
      computePartNum,
      computeQuantity,
      isPurchaseOrder,
      openTaxRate,
      parentFieldName,
    ],
  );

  /**
   * 组合品-子商品改变时重算逻辑
   * * 先重算当前子商品
   * * 再重算组合品
   */
  const calcBomSubGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(
      row: T,
      list: T[],
      changed: CommonRecord,
    ): T[] => {
      /** --------------------重算当前子商品-------------------- */
      const [newSubRow] = calcSingleGoodsPrice(row, changed) || [];

      /** --------------------重算组合品--------------------*/
      /** 子商品对应的组合品 */
      const parentRow = list?.find(
        (item) =>
          item.uid === newSubRow[parentFieldName as keyof typeof newSubRow],
      ) as T;

      /** 当前组合品下其他子商品 */
      const otherSubRows = list?.filter((item) => {
        return (
          item?.[parentFieldName as keyof typeof item] === parentRow?.uid &&
          item?.uid !== newSubRow?.uid
        );
      });

      const { receivedQty, remainingQty, ...rest } = calcBomGoodsPriceBySub(
        parentRow?.purchaseQty,
        [newSubRow, ...otherSubRows],
      );

      /** 重算后的组合品 */
      const newParentRow = {
        ...parentRow,
        ...rest,
        ...(isPurchaseOrder ? { receivedQty, remainingQty } : {}), // 采购订单特有字段
      };

      return [newParentRow, newSubRow, ...otherSubRows];
    },
    [
      calcBomGoodsPriceBySub,
      calcSingleGoodsPrice,
      isPurchaseOrder,
      parentFieldName,
    ],
  );

  /** 批量修改后计算
   * * 先重算子商品
   * * 再重算组合品
   * * 注：需数组反转
   */
  const batchModifyCalcGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(obj: {
      dataSource: T[];
      name: string;
      value?: number;
      /** 是否是导入后批量计算-通过数量字段进行重算 */
      isExport?: boolean;
    }) => {
      const { dataSource, name, value, isExport = false } = obj;
      const newDataSource = cloneDeep(dataSource).reverse();
      const newList: T[] = [];

      newDataSource?.forEach((item) => {
        /** 当前批量修改的字段最新值，导入则用原来的值 */
        const newValue = (
          isExport ? item[name as keyof typeof item] : value
        ) as number;

        /** 更新到最新值的商品 */
        const newItem: T = { ...item, [name]: newValue };

        if (!newItem?.isBom || newItem?.isChild) {
          /** --------------------重算单品、组合品-子商品-------------------- */

          /** 子商品的数量需重新计算，因为子商品数量原本可能大于1 */
          let newPurchaseQty = newItem?.purchaseQty;

          if (newItem?.isChild && name === 'purchaseQty') {
            // 子商品 && 批量修改数量
            if (isExport) {
              // 如果是导入，需要根据父商品的数量去计算子商品数量
              const parentItem = dataSource?.find(
                (item) => item.uid === newItem?.parent_uid,
              );
              newPurchaseQty = computeQuantity(
                newValue,
                parentItem?.purchaseQty,
              );
            } else {
              newPurchaseQty = computeQuantity(
                newValue,
                newItem?.originQuality,
              );
            }
          }

          const result = calcSingleGoodsPrice(
            { ...newItem, purchaseQty: newPurchaseQty },
            { [name]: newValue },
          );
          newList.push(...result);
        } else {
          /** --------------------重算组合品-------------------- */

          /** 组合品下的子商品 */
          const subRows = newList.filter(
            (item) =>
              item[parentFieldName as keyof typeof item] === newItem?.uid,
          );

          const { receivedQty, remainingQty, ...rest } = calcBomGoodsPriceBySub(
            newItem?.purchaseQty,
            subRows,
          );

          const newParentRow = {
            ...newItem,
            ...rest,
            ...(isPurchaseOrder ? { receivedQty, remainingQty } : {}), // 采购订单特有字段
            totalWeight:
              !isNil(newItem?.purchaseQty) && !isNil(newItem?.weight)
                ? retainNumberSixDecimal(
                    Number(newItem?.purchaseQty) * Number(newItem?.weight),
                  )
                : undefined,
          };
          newList.push(newParentRow);
        }
      });

      return newList;
    },
    [
      calcSingleGoodsPrice,
      computeQuantity,
      calcBomGoodsPriceBySub,
      isPurchaseOrder,
      parentFieldName,
    ],
  );

  /** 导入商品重算组合品及子商品
   * * 采购单是不支持修改组合品的，但是导入组合时需要均摊计算子商品
   * * 先重算组合品
   * * 再重算子商品
   */
  const calcImportBomGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(
      row: T,
      list: T[],
      changed: CommonRecord,
    ): T[] => {
      /** --------------------重算组合品-------------------- */
      const [parentRow] = calcSingleGoodsPrice(row, changed) || [];

      /** --------------------重算子商品--------------------
       * 先根据子商品分摊比例对金额进行分摊，注：处理尾差
       */
      const {
        uid,
        purchaseQty, // 组合品-数量
        totalAmount, // 组合品-折前(含税)金额
        discount: parentDiscount, // 组合品-折扣
        discountTotalAmount = 0, // 组合品-折后(含税)金额
      } = parentRow;
      const parentDiscountTotalAmount = retainNumberTwoDecimal(
        Number(discountTotalAmount) || 0,
      );

      /** 组合品下的子商品 */
      const subRows = list.filter(
        (item) => item[parentFieldName as keyof typeof item] === uid,
      );

      /** 最后一个非赠品且分摊比例>0的子商品，用于处理尾差 */
      const lastItem = subRows.findLast((item) => !item.isGift && !!item.ratio);

      /** 剩余待分摊的折前(含税)金额[根据子商品本身比例进行分摊] */
      let restTotalAmount: number = totalAmount || 0;

      /* *剩余待分摊的折后(含税)金额[根据子商品本身比例进行分摊] */
      let restDiscountTotalAmount: number = parentDiscountTotalAmount;

      const newSubRows = subRows?.map((item) => {
        const { uid, ratio, originQuality = 1, discount, tax } = item;

        /** 子商品-商品数量，子商品数量不支持修改，但有可能大于1*/
        const newPurchaseQty = computeQuantity(purchaseQty, originQuality);

        /** 子商品-折后(含税)金额[根据分摊比例计算] */
        let newDiscountTotalAmount: number | undefined =
          computeSubGoodsAmountByRatio(parentDiscountTotalAmount, ratio) || 0;
        if (lastItem?.uid === uid) {
          // 最后一个非赠品且分摊比例>0的子商品，金额直接使用剩余待分摊的折后(含税)金额
          newDiscountTotalAmount = restDiscountTotalAmount;
        } else {
          restDiscountTotalAmount = retainNumberTwoDecimal(
            Number(restDiscountTotalAmount) - Number(newDiscountTotalAmount),
          );
        }

        /** 子商品-折前(含税)金额=折后含税金额/折扣 [仅添加组合品、导入组合品重算时使用] */
        let newTotalAmount: number | undefined = retainNumberTwoDecimal(
          newDiscountTotalAmount / (Number(discount) || 1),
        );
        if (lastItem?.uid === uid) {
          // 最后一个非赠品且分摊比例>0的子商品，金额直接使用剩余待分摊的折前(含税)金额
          newTotalAmount = restTotalAmount;
        } else {
          restTotalAmount = retainNumberTwoDecimal(
            Number(restTotalAmount) - Number(newTotalAmount),
          );
        }

        /** 子商品-折前(含税)单价=折前(含税)金额/数量 */
        let newCostAmount = computeCostByTotalAmount(
          newTotalAmount,
          newPurchaseQty,
        );

        /** 如果主商品没有价格，那么子商品的单价、折前金额、折后单价、折后金额都为空 */
        if (isNil(totalAmount)) {
          newDiscountTotalAmount = undefined;
          newTotalAmount = undefined;
          newCostAmount = undefined;
        }

        /** 子商品-折后(含税)单价=折后(含税)金额/数量 */
        const newDiscountCostAmount = computeCostByTotalAmount(
          newDiscountTotalAmount,
          newPurchaseQty,
        );

        /** 子商品-折后不含税单价 */
        let newTaxDiscountCostAmount: number | undefined;
        /** 子商品-折后不含税金额 */
        let newTaxDiscountTotalAmount: number | undefined;
        /** 子商品-税额 */
        let newTaxAmount: number | undefined;
        if (openTaxRate) {
          // 开启管税
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            tax,
            newPurchaseQty,
            newDiscountTotalAmount,
          );

          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }

        return {
          ...item,
          /** 商品数量 */
          purchaseQty: newPurchaseQty,
          /** 折扣 */
          discount: parentDiscount,
          /** 折前(含税)单价 */
          costAmount: newCostAmount,
          /** 折前(含税)金额 */
          totalAmount: newTotalAmount,
          /** 折后(含税)单价 */
          discountCostAmount: newDiscountCostAmount,
          /** 折后(含税)金额 */
          discountTotalAmount: newDiscountTotalAmount,
          ...(openTaxRate
            ? {
                /** 折后不含税单价 */
                taxDiscountCostAmount: newTaxDiscountCostAmount,
                /** 折后不含税金额 */
                taxDiscountTotalAmount: newTaxDiscountTotalAmount,
                /** 税额 */
                taxAmount: newTaxAmount,
              }
            : {}),
        };
      });

      /** --------------------重算组合品的折后不含税金额、折后不含税单价、税额-------------------- */
      /** 组合品-折后不含税金额=子商品的折后不含税金额之和 */
      const newParentTaxDiscountTotalAmount = retainNumberTwoDecimal(
        newSubRows.reduce((total, { taxDiscountTotalAmount }) => {
          return total + (Number(taxDiscountTotalAmount) || 0);
        }, 0),
      );

      /** 组合品-折后不含税单价=折后不含税金额/数量 */
      const newParentTaxDiscountCostAmount = computeCostByTotalAmount(
        newParentTaxDiscountTotalAmount,
        parentRow?.purchaseQty,
      );

      /** 组合品-税额 */
      const newParentTaxAmount = computeTaxAmount(
        parentRow?.discountTotalAmount,
        newParentTaxDiscountTotalAmount,
      );

      /** 组合品 */
      const newParentRow = {
        ...parentRow,
        taxDiscountTotalAmount: newParentTaxDiscountTotalAmount,
        taxDiscountCostAmount: newParentTaxDiscountCostAmount,
        taxAmount: newParentTaxAmount,
      };

      return [newParentRow, ...newSubRows];
    },
    [
      calcSingleGoodsPrice,
      computeCostByTotalAmount,
      computeTaxAmount,
      parentFieldName,
      computeQuantity,
      computeSubGoodsAmountByRatio,
      openTaxRate,
      computeTaxPriceByDiscountCostAmount,
    ],
  );

  /** 导入商品重算逻辑
   * * 通过数量字段进行重算
   */
  const calcImportGoodsPrice = useCallback(
    <T extends PurchaseBillDetailDTO>(dataSource: T[]) => {
      const newDataSource = cloneDeep(dataSource).reverse();
      const newList: T[] = [];

      newDataSource?.forEach((item) => {
        const { isBom, isChild, purchaseQty } = item;
        const newItem = { ...item, ['purchaseQty']: purchaseQty };

        if (isBom) {
          /** --------------------重算组合品--------------------*/
          const result = calcImportBomGoodsPrice(item, dataSource, {
            purchaseQty,
          });
          newList.push(...result);
        } else if (!isChild) {
          /** --------------------重算单品--------------------*/
          const result = calcSingleGoodsPrice(newItem, {
            ['purchaseQty']: purchaseQty,
          });
          newList.push(...result);
        }
      });

      return newList;
    },
    [calcImportBomGoodsPrice, calcSingleGoodsPrice],
  );

  /** 列表合计
   * * 未开启管税：折前金额、折后金额、数量
   * * 开启管税：折前含税金额、折后含税金额、折后不含税金额、税额、数量
   */
  const calcSummaryData = useCallback(
    <T extends PurchaseBillGoodsDTO>(
      list: T[],
    ): PurchaseBillSummaryDataType => {
      // 根据list的uid的查看权限，如果有不能查看的直接返回***字符串
      const hasNoCostAuth = list.some(
        (item) => !getSharedRevealWhileEditing(item.uid ?? ''),
      );

      const total = list.reduce(
        (acc, item) => {
          const zeroAmount = item.isChild || item.isGift;

          const currentTotalAmount = retainNumberTwoDecimalV2(
            zeroAmount ? 0 : Number(item.totalAmount) || 0,
          );
          const currentDiscountTotalAmount = retainNumberTwoDecimalV2(
            zeroAmount ? 0 : Number(item.discountTotalAmount) || 0,
          );
          const currentTaxDiscountTotalAmount = openTaxRate
            ? retainNumberTwoDecimal(
                zeroAmount ? 0 : Number(item.taxDiscountTotalAmount) || 0,
              )
            : 0;
          const currentTaxAmount = openTaxRate
            ? retainNumberTwoDecimal(
                zeroAmount ? 0 : Number(item.taxAmount) || 0,
              )
            : 0;

          return {
            /** 数量 */
            purchaseQty:
              Number(acc.purchaseQty) +
              (item.isChild ? 0 : Number(item.purchaseQty) || 0),
            /** 折前(含税)金额 */
            totalAmount: Number(acc.totalAmount) + currentTotalAmount,
            /** 折后(含税)金额 */
            discountTotalAmount:
              Number(acc.discountTotalAmount) + currentDiscountTotalAmount,
            /** 折后不含税金额 */
            taxDiscountTotalAmount:
              Number(acc.taxDiscountTotalAmount) +
              currentTaxDiscountTotalAmount,
            /** 税额 */
            taxAmount: Number(acc.taxAmount) + currentTaxAmount,
            weight:
              Number(acc.weight) +
              (item.isChild ? 0 : Number(item.weight) || 0),
            totalWeight:
              Number(acc.totalWeight) +
              (item.isChild ? 0 : Number(item.totalWeight) || 0),
          };
        },
        {
          purchaseQty: 0,
          totalAmount: 0,
          discountTotalAmount: 0,
          taxDiscountTotalAmount: 0,
          taxAmount: 0,
          weight: 0,
          totalWeight: 0,
        },
      );

      const totalAmount =
        total.totalAmount === 0
          ? DEFAULT_AMOUNT
          : retainNumberTwoDecimal(total.totalAmount);

      const discountTotalAmount =
        total.discountTotalAmount === 0
          ? DEFAULT_AMOUNT
          : retainNumberTwoDecimal(total.discountTotalAmount);

      let taxDiscountTotalAmount: number | string = DEFAULT_AMOUNT;
      if (openTaxRate) {
        taxDiscountTotalAmount =
          total.taxDiscountTotalAmount === 0
            ? DEFAULT_AMOUNT
            : retainNumberTwoDecimal(total.taxDiscountTotalAmount);
      }

      return {
        /** 数量 */
        purchaseQty:
          total.purchaseQty === 0
            ? DEFAULT_COUNT
            : retainNumberTwoDecimal(total.purchaseQty),
        /** 折前(含税)金额 */
        totalAmount: hasNoCostAuth ? NO_GLOBAL_COST_AUTH_TEXT : totalAmount,
        /** 折后(含税)金额 */
        discountTotalAmount: hasNoCostAuth
          ? NO_GLOBAL_COST_AUTH_TEXT
          : discountTotalAmount,
        weight:
          total.weight === 0
            ? DEFAULT_COUNT
            : retainNumberSixDecimal(total.weight),
        totalWeight:
          total.totalWeight === 0
            ? DEFAULT_COUNT
            : retainNumberSixDecimal(total.totalWeight),
        ...(openTaxRate
          ? {
              /** 折后不含税金额 */
              taxDiscountTotalAmount: hasNoCostAuth
                ? NO_GLOBAL_COST_AUTH_TEXT
                : taxDiscountTotalAmount,
              /** 税额 */
              taxAmount:
                total.taxAmount === 0
                  ? DEFAULT_AMOUNT
                  : retainNumberTwoDecimal(total.taxAmount),
            }
          : {}),
      };
    },
    [getSharedRevealWhileEditing, openTaxRate],
  );

  const formatGoodsPriceParams = useCallback(
    (item: PurchaseBillGoodsDTO) => {
      const {
        purchaseQty,
        costAmount,
        totalAmount,
        discountCostAmount,
        discountTotalAmount,
        taxDiscountCostAmount,
        taxDiscountTotalAmount,
        taxAmount,
        tax,
        ...rest
      } = item;

      /** 折前(含税)金额 */
      const newTotalAmount = Number(totalAmount);
      /** 折后(含税)金额 */
      const newDiscountTotalAmount = Number(discountTotalAmount);
      /** 税额 */
      const newTaxAmount = Number(taxAmount);
      /** 税率 */
      const newTax = Number(tax) || 0;

      /** 折前不含税单价 */
      let newTaxCostAmount: number | undefined;
      /** 折前不含税金额 */
      let newTaxTotalAmount: number | undefined;
      /** 折后不含税单价 */
      let newTaxDiscountCostAmount: number | undefined;
      /** 折后不含税金额 */
      let newTaxDiscountTotalAmount: number | undefined;

      if (openTaxRate) {
        // 开启管税
        const newCostAmount = Number(costAmount) || 0;
        // 折前不含税单价保留多位小数用来计算金额
        newTaxCostAmount = newCostAmount / (1 + newTax / 100);
        // 折前不含税金额
        newTaxTotalAmount = newTaxCostAmount * Number(purchaseQty);
        // 折后不含税单价
        newTaxDiscountCostAmount = Number(taxDiscountCostAmount);
        // 折后不含税金额
        newTaxDiscountTotalAmount = Number(taxDiscountTotalAmount);
      } else {
        /** 未开启管税，采购类单据也要传不含税的单价和金额
         * * 不含税的单价金额 = 含税的单价金额
         */
        newTaxCostAmount = Number(costAmount);
        newTaxTotalAmount = newTotalAmount;
        newTaxDiscountCostAmount = Number(discountCostAmount);
        newTaxDiscountTotalAmount = newDiscountTotalAmount;
      }

      return {
        ...rest,
        /** 数量 */
        purchaseQty,
        /** 折前(含税)单价 */
        costAmount,
        /** 折前(含税)金额 */
        totalAmount: Number.isNaN(newTotalAmount)
          ? totalAmount
          : retainNumberTwoDecimalV2(newTotalAmount),
        /** 折后(含税)单价 */
        discountCostAmount,
        /** 折后(含税)金额 */
        discountTotalAmount: Number.isNaN(newDiscountTotalAmount)
          ? discountTotalAmount
          : retainNumberTwoDecimalV2(newDiscountTotalAmount),
        /** 折前不含税单价 */
        taxCostAmount:
          isNil(newTaxCostAmount) || Number.isNaN(newTaxCostAmount)
            ? undefined
            : retainNumberFourDecimalV2(newTaxCostAmount),
        /** 折前不含税金额 */
        taxTotalAmount:
          isNil(newTaxTotalAmount) || Number.isNaN(newTaxTotalAmount)
            ? undefined
            : retainNumberTwoDecimalV2(newTaxTotalAmount),
        /** 折后不含税单价 */
        taxDiscountCostAmount: isValidNumber(newTaxDiscountCostAmount)
          ? newTaxDiscountCostAmount
          : undefined,
        /** 折后不含税金额 */
        taxDiscountTotalAmount:
          isNil(newTaxDiscountTotalAmount) ||
          Number.isNaN(newTaxDiscountTotalAmount)
            ? undefined
            : retainNumberTwoDecimalV2(newTaxDiscountTotalAmount),
        ...(openTaxRate
          ? {
              /** 税率 */
              tax: newTax,
              /** 税额 */
              taxAmount: Number.isNaN(newTaxAmount)
                ? newTaxAmount
                : retainNumberTwoDecimal(newTaxAmount),
            }
          : {}),
      };
    },
    [openTaxRate],
  );

  /** 保存时处理商品列表参数
   * * 金额字段需保留2位小数
   * * 开启管税时：需计算折前不含税单价和折前不含税金额传参
   */
  const formatGoodsListPriceParams = useCallback(
    <T extends PurchaseBillGoodsDTO>(list: T[]): T[] => {
      const newList = list.map((item) => {
        if (item.isBom) {
          /** 组合品
           * * 组合品的折前不含税金额、折后不含税金额要通过子商品计算
           * * 再根据金额算不含税单价
           */
          const {
            detailList = [],
            totalAmount,
            discountTotalAmount,
            tax,
          } = item;

          /** 组合品-子商品 */
          const newDetailList = detailList.map((subItem: T) => {
            const newSubItem = formatGoodsPriceParams(subItem);
            return newSubItem;
          }) as T[];

          /** 折前(含税)金额 */
          const newTotalAmount = Number(totalAmount);
          /** 折后(含税)金额 */
          const newDiscountTotalAmount = Number(discountTotalAmount);

          /** 折前不含税单价 */
          let newTaxCostAmount: number | undefined;
          /** 折前不含税金额 */
          let newTaxTotalAmount: number | undefined;
          /** 折后不含税单价 */
          let newTaxDiscountCostAmount: number | undefined;
          /** 折后不含税金额 */
          let newTaxDiscountTotalAmount: number | undefined;
          /** 税额 */
          let newTaxAmount: number | undefined;

          if (openTaxRate) {
            // 开启管税
            // 折前不含税金额=子商品折前不含税金额(四舍五入保留2位小数)之和
            newTaxTotalAmount = retainNumberTwoDecimal(
              newDetailList?.reduce((pre, next) => {
                return (
                  pre +
                  retainNumberTwoDecimal(Number(next?.taxTotalAmount || 0))
                );
              }, 0),
            );
            // 折前不含税单价=(2位小数)折前不含税金额/数量
            newTaxCostAmount = computeCostByTotalAmount(
              newTaxTotalAmount,
              item?.purchaseQty,
            );

            // 折后不含税金额=子商品折后不含税金额(四舍五入保留2位小数)之和
            newTaxDiscountTotalAmount = retainNumberTwoDecimal(
              newDetailList?.reduce((pre, next) => {
                return (
                  pre +
                  retainNumberTwoDecimal(
                    Number(next?.taxDiscountTotalAmount || 0),
                  )
                );
              }, 0),
            );
            // 折后不含税单价=(2位小数)折后不含税金额/数量
            newTaxDiscountCostAmount = computeCostByTotalAmount(
              newTaxDiscountTotalAmount,
              item?.purchaseQty,
            );
            // 税额=(2位小数)折后含税金额-折后不含税金额
            newTaxAmount = computeTaxAmount(
              newDiscountTotalAmount,
              newTaxDiscountTotalAmount,
            );
          }

          return {
            ...item,
            detailList: newDetailList,
            /** 折前(含税)金额 */
            totalAmount: Number.isNaN(newTotalAmount)
              ? totalAmount
              : retainNumberTwoDecimalV2(newTotalAmount),
            /** 折后(含税)金额 */
            discountTotalAmount: Number.isNaN(newDiscountTotalAmount)
              ? discountTotalAmount
              : retainNumberTwoDecimalV2(newDiscountTotalAmount),
            /** 折前不含税单价 */
            taxCostAmount: newTaxCostAmount,
            /** 折前不含税金额 */
            taxTotalAmount: newTaxTotalAmount,
            /** 折后不含税单价 */
            taxDiscountCostAmount: newTaxDiscountCostAmount,
            /** 折后不含税金额 */
            taxDiscountTotalAmount: newTaxDiscountTotalAmount,
            // 开启管税时传税率和税额
            ...(openTaxRate ? { tax, taxAmount: newTaxAmount } : {}),
          } as T;
        } else {
          // 单品
          const newItem = formatGoodsPriceParams(item);
          return newItem as T;
        }
      });

      return newList;
    },
    [
      computeCostByTotalAmount,
      computeTaxAmount,
      formatGoodsPriceParams,
      openTaxRate,
    ],
  );

  const calcPriceByFormula = useCallback(
    async <T extends PurchaseBillGoodsDTO>(
      skuIdList: string[],
      calculateValue: PriceCalculateType,
      list: T[],
      fieldName: 'discountCostAmount' | 'costAmount',
      warehouseId?: string,
      supplierId?: string,
      customerId?: string,
    ) => {
      if (!skuIdList?.length) {
        return;
      }

      const {
        basicPrice,
        percentage,
        operator,
        fixedValue,
        isNumberCustomFiled,
      } = calculateValue;
      const priceMap: Map<string | undefined, number | undefined> = new Map();
      const res = await mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice({
        skuIdList,
        id: isNumberCustomFiled
          ? BillGetCalculatePriceType.自定义数值字段
          : basicPrice,
        warehouseId,
        supplierId,
        definedFieldCode: isNumberCustomFiled ? basicPrice : undefined,
        calculateType: operator,
        calculateValue: fixedValue,
        percent: percentage,
        customerId: customerId,
      });
      if (res.data?.failList && res.data?.failList?.length > 0 && res.success) {
        //注意后端可能返回了多个code一样的商品，前端也有多个一样的goodsNo 所以这个时候找到的行号要跟后端返回的顺序保持一致就好了
        // 1. 创建一个映射，用于根据商品编码查找其对应的所有原始行号
        const codeToIndicesMap: Map<string, number[]> = new Map();
        list.forEach((item, index) => {
          const code = item?.skuCode || '';
          if (!codeToIndicesMap.has(code)) {
            codeToIndicesMap.set(code, []);
          }

          // 将行号（index）存入数组，这样同一编码的商品就有多个行号
          codeToIndicesMap.get(code)?.push(index);
        });
        // 2. 为失败列表分配行号，保持与后端返回顺序一致
        // 假设后端返回的 failList 顺序已与 list 中的某种逻辑顺序对应（例如按首次出现顺序）
        // 我们按顺序消费 map 中存储的行号
        res.data.failList.forEach((el, failIndex) => {
          const indices = codeToIndicesMap.get(el.code);
          if (indices && indices.length > 0) {
            // 取第一个可用的行号，并移除
            el.index = indices.shift()! + 1; // +1 是因为行号通常从1开始显示
            // 但此方法在多数“顺序一致”的场景下是最高效的。
          } else {
            // 如果没有找到，可以用一个默认值或保持 undefined
            el.index = 0;
          }
        });
        batchOperationConfirm({
          response: res,
          tableId: 'priceGetResult',
          copyKey: 'code',
          showIndex: false,
          getTableColumns: () => [
            {
              key: 'index',
              dataIndex: 'index',
              title: '行号',
              width: 50,
            },
            {
              key: 'code',
              dataIndex: 'code',
              title: '规格编码',
            },
            {
              key: 'name',
              dataIndex: 'name',
              title: '商品名称',
            },
            {
              key: 'failureReason',
              dataIndex: 'failureReason',
              title: '失败原因',
            },
          ],
        });
      }
      if (res.success && res.data) {
        const { detailList = [] } = res.data;
        detailList.forEach((item) => {
          if (item.price) {
            priceMap.set(item.skuId, item.price);
          } else {
            priceMap.set(item.skuId, undefined); // 如果没有价格，设置为 null 或者不存储
          }
        });

        const dataSource = list.map((item) => {
          if (priceMap.get(item.skuId)) {
            item[fieldName] = priceMap.get(item.skuId);
          }
          return item;
        });
        const newList = batchModifyCalcGoodsPrice({
          dataSource,
          name: fieldName,
          isExport: true,
        });

        return newList;
      }
    },

    [
      batchModifyCalcGoodsPrice,
      mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice,
    ],
  );

  /**
   * 根据子商品重新计算组合品的折后不含税金额，并统一计算所有商品的税额
   * @param list 商品数据源（会被直接修改）
   * @description
   * 1. 遍历所有组合品，将其折后不含税金额同步为子商品折后不含税金额之和
   * 2. 遍历所有商品（包括单品和组合品），计算税额
   *
   * @使用场景 原单退货
   * 因为加入了可以单个推送组合品的子商品，导致数量发生变化，需要在选择原单的时候重新计算，
   * 不然默认拿的是子商品的默认值（后端返回的字段），会导致组合品的金额不准确。
   *
   * @使用地方 采购退货单
   */
  const reCalculateBomAmountAndTax = useCallback(
    <T extends PurchaseBillDetailDTO>(list: T[]): void => {
      if (!openTaxRate) {
        return;
      }

      // 重新计算所有组合品的折后不含税金额
      list.forEach((item) => {
        if (item.isBom) {
          // 找到该组合品的所有子商品
          // 子商品通过 parentFieldName (parent_uid) 或 parentDetailId 关联到组合品
          const subGoodsList = list.filter(
            (subItem) =>
              subItem.isChild &&
              (subItem[parentFieldName as keyof typeof subItem] === item.uid ||
                subItem.parentDetailId === item.id ||
                (subItem as { parent_uid?: string }).parent_uid === item.uid),
          );

          // 组合品的折后不含税金额 = 子商品的折后不含税金额之和
          if (subGoodsList.length > 0) {
            const sumTaxDiscountTotalAmount = subGoodsList.reduce(
              (pre, next) => {
                return (
                  pre +
                  retainNumberTwoDecimal(
                    Number(next?.taxDiscountTotalAmount || 0),
                  )
                );
              },
              0,
            );
            item.taxDiscountTotalAmount = retainNumberTwoDecimal(
              sumTaxDiscountTotalAmount,
            );
          }
        }
      });

      // 计算所有商品的税额（需要在组合品的 taxDiscountTotalAmount 计算之后）
      list.forEach((item) => {
        if (!isNil(item.totalAmount) && !isNil(item.taxDiscountTotalAmount)) {
          item.taxAmount = retainNumberTwoDecimal(
            Number(item.totalAmount) - Number(item.taxDiscountTotalAmount),
          );
        }
      });
    },
    [openTaxRate, parentFieldName],
  );

  return {
    computeBoxNum,
    computePartNum,
    calcSingleGoodsPrice,
    calcBomGoodsPrice,
    calcBomSubGoodsPrice,
    batchModifyCalcGoodsPrice,
    calcImportGoodsPrice,
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
    reCalculateBomAmountAndTax,
  };
};
