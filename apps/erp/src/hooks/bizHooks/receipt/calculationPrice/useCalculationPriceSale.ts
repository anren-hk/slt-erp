import { useCallback } from 'react';
import {
  parseJSON,
  retainNumberFourDecimalV2,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import { useCalculationFormula } from './useCalculationFormula';
import type { SalesBillSummaryDataType, CalculationPriceProps } from '../types';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { DEFAULT_AMOUNT, DEFAULT_COUNT, isValidNumber } from '@slt/utils';
import { isNil } from 'lodash-es';

import { BillGetCalculatePriceType, batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice } from '@slt/services';

import type { PriceCalculateType } from '@slt/biz-ui';

/**【销售类单据】计算逻辑：销售出库单、销售退货单;
 * 1、单品改变时重算逻辑；
 * 2、组合品改变时重算逻辑，还需重算子商品金额；
 * 3、组合品--子商品改变时重算逻辑，还需重算组合品金额；
 */
export const useCalculationPriceSale = (props: CalculationPriceProps) => {
  const { parentFieldName, openTaxRate = false } = props;
  const {
    computeTotalByCostAmount,
    computeSubGoodsAmountByRatio,
    computeQuantity,
    computeDiscountCostAmountByCostAmount,
    computeSubGoodsTotalAmount,
    computeDiscountTotalAmountByCostAmount,
    computeTaxAmount,
    computeCostByTotalAmount,
    computeDiscountByDiscountCostAmount,
    computeCostAmount,
    computeTotalAmountByDiscountTotalAmount,
    computeTaxPriceByDiscountCostAmount,
    computeDiscountByDiscountTotalAmount,
  } = useCalculationFormula();

  const { mutate: mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice } =
    useMutation(basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice);

  /** 单品改变时重算逻辑 */
  const calcSingleGoodsPrice = useCallback(
    <T extends SaleBillDetailDTO>(row: T, changed: CommonRecord): T[] => {
      const {
        saleQty, // 数量
        discount, // 折扣
        discountAmount, // 优惠分摊金额
        costAmount, // 折前(含税)单价
        totalAmount, // 折前(含税)金额
        discountCostAmount, // 折后(含税)单价
        discountTotalAmount, // 折后(含税)金额

        taxDiscountCostAmount, // 折后不含税单价
        taxDiscountTotalAmount, // 折后不含税金额
        tax, // 税率
        taxAmount, // 税额
        isBom,
      } = row;

      /** 折扣 */
      let newDiscount = discount;
      /** 优惠分摊金额 */
      let newDiscountAmount = discountAmount;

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
        newTaxDiscountCostAmount = taxDiscountCostAmount;
        newTaxDiscountTotalAmount = taxDiscountTotalAmount;
        newTax = tax;
        newTaxAmount = taxAmount;
      }

      if ('costAmount' in changed || 'saleQty' in changed) {
        // --------------------折前(含税)单价、数量变化--------------------
        newCostAmount = costAmount;

        // 折前(含税)金额
        newTotalAmount = computeTotalByCostAmount(newCostAmount, saleQty);
        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );
        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
            newDiscountTotalAmount,
          );
          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('totalAmount' in changed) {
        // --------------------折前(含税)金额变化--------------------
        newTotalAmount = totalAmount;

        // 折前(含税)单价
        newCostAmount = computeCostByTotalAmount(newTotalAmount, saleQty);
        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );
        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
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
          saleQty,
          newDiscount,
          newDiscountAmount,
        );
        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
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
          saleQty,
        );

        // 折扣
        newDiscount = computeDiscountByDiscountCostAmount(
          newDiscountCostAmount,
          saleQty,
          newTotalAmount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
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
            saleQty,
          );

          // 折前(含税)单价=折后金额/数量/折扣
          newCostAmount = computeCostAmount(
            newDiscountTotalAmount,
            saleQty,
            newDiscount,
          );

          // 折前(含税)金额=(折后金额/数量/折扣)*数量
          newTotalAmount = computeTotalAmountByDiscountTotalAmount(
            newDiscountTotalAmount,
            newDiscount,
          );
        } else {
          /** ------折前(含税)单价为有效值------ */

          // 折扣(折后单价需要保留8位小数的折扣来计算)
          newDiscount = computeDiscountByDiscountTotalAmount(
            newDiscountTotalAmount,
            newTotalAmount,
            newDiscountAmount,
            false,
          );

          /** 折后(含税)单价 */
          newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
            newCostAmount,
            saleQty,
            newDiscount,
            newDiscountAmount,
          );
        }

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
            newDiscountTotalAmount,
          );
          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('discountAmount' in changed) {
        // --------------------优惠分摊金额改变--------------------
        newDiscountAmount = discountAmount;

        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );

        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          newCostAmount,
          saleQty,
          newDiscount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
            newDiscountTotalAmount,
          );
          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('tax' in changed && openTaxRate && !isBom) {
        // --------------------开启管税时 税率变化--------------------
        newTax = tax;

        const result = computeTaxPriceByDiscountCostAmount(
          newDiscountCostAmount,
          newTax,
          saleQty,
          newDiscountTotalAmount,
        );
        // 折后不含税单价
        newTaxDiscountCostAmount = result.taxDiscountCostAmount;
        // 折后不含税金额
        newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
        // 税额
        newTaxAmount = result.taxAmount;
      } else if ('isGift' in changed) {
        // --------------------标记赠品--------------------
        newCostAmount = 0;
        newTotalAmount = 0;
        newDiscountCostAmount = 0;
        newDiscountTotalAmount = 0;
        newDiscountAmount = 0;
        if (openTaxRate) {
          newTaxDiscountCostAmount = 0;
          newTaxDiscountTotalAmount = 0;
          newTaxAmount = 0;
        }
      }

      return [
        {
          ...row,
          /** 折前(含税)单价 */
          costAmount: newCostAmount,
          /** 折前(含税)金额 */
          totalAmount: newTotalAmount,
          /** 折后(含税)单价 */
          discountCostAmount: newDiscountCostAmount,
          /** 折后(含税)金额 */
          discountTotalAmount: newDiscountTotalAmount,
          /** 优惠分摊金额 */
          discountAmount: newDiscountAmount,
          /** 折扣 */
          discount:
            !isNil(newDiscount) && !isNaN(Number(newDiscount))
              ? retainNumberTwoDecimal(Number(newDiscount))
              : newDiscount,
          ...(openTaxRate
            ? {
                /** 折后不含税单价 */
                taxDiscountCostAmount: newTaxDiscountCostAmount,
                /** 折后不含税金额 */
                taxDiscountTotalAmount: newTaxDiscountTotalAmount,
                /** 税额 */
                taxAmount: newTaxAmount,
                /** 税率 */
                tax: newTax,
              }
            : {}),
        },
      ];
    },
    [
      openTaxRate,
      computeTotalByCostAmount,
      computeDiscountTotalAmountByCostAmount,
      computeDiscountCostAmountByCostAmount,
      computeTaxPriceByDiscountCostAmount,
      computeCostByTotalAmount,
      computeDiscountByDiscountCostAmount,
      computeCostAmount,
      computeTotalAmountByDiscountTotalAmount,
      computeDiscountByDiscountTotalAmount,
    ],
  );

  /**
   * 组合品改变时重算逻辑：先重算组合品, 再重算子商品
   * * 注：子商品的折前(含税)金额、折后(含税)金额是通过分摊比例计算的; 子商品的折后不含税单价、折后不含税金额、税额走单品计算逻辑
   * * 注：子商品重算完成后，组合品的折后不含税金额等于子商品的折后不含税金额之和; 再通过折后不含税金额去计算折后不含税单价与税额
   */
  const calcBomGoodsPrice = useCallback(
    <T extends SaleBillDetailDTO>(
      row: T,
      list: T[],
      changed: CommonRecord,
    ): T[] => {
      /** --------------------重算组合品金额-------------------- */
      const [parentRow] = calcSingleGoodsPrice(row, changed) || [];

      const {
        uid,
        saleQty: parentSaleQty, // 组合品-数量
        discount: parentDiscount, // 组合品-折扣
        discountAmount: parentDiscountAmount = 0, // 组合品-优惠分摊金额
        totalAmount: parentTotalAmount, // 组合品-折前(含税)金额
        discountTotalAmount: parentDiscountTotalAmount = 0, // 组合品-折后(含税)金额
      } = parentRow || {};

      /** --------------------重算子商品金额--------------------
       * 1、先根据子商品分摊比例对折后金额、优惠分摊金额进行分摊，注：处理尾差
       * 2、再根据折后金额、优惠分摊金额及折扣 计算折前金额，注：处理尾差
       * 3、根据折前金额、折后金额和数量再重算折前单价、折后单价
       * */

      /** 组合品下的子商品 */
      const subRows = list
        .filter((item) => item[parentFieldName] === uid)
        .map((r) => {
          // 组合品没有税率，当修改的是税率时(批量修改)，需要先更新子商品的税率
          return { ...r, ...('tax' in changed ? changed : {}) };
        });

      /** 最后一个非赠品且分摊比例>0的子商品，用于处理尾差 */
      const lastItem = subRows.findLast((item) => !item.isGift && !!item.ratio);

      /** 组合品的折前(含税)金额(保留2位小数) */
      const pTotalAmount =
        retainNumberTwoDecimal(Number(parentTotalAmount)) || 0;
      /** 剩余待分摊的折前(含税)金额 */
      let restTotalAmount: number = pTotalAmount;

      /** 组合品的折后(含税)金额(保留2位小数) */
      const pDiscountTotalAmount =
        retainNumberTwoDecimal(Number(parentDiscountTotalAmount)) || 0;
      /** 剩余待分摊的折后(含税)金额[根据子商品本身比例进行分摊] */
      let restDiscountTotalAmount: number = pDiscountTotalAmount;

      /** 组合品的优惠分摊金额(保留2位小数) */
      const pDiscountAmount =
        retainNumberTwoDecimal(Number(parentDiscountAmount)) || 0;
      /** 剩余待分摊的优惠分摊金额[根据子商品折后金额比例进行分摊] */
      let restDiscountAmount: number = pDiscountAmount || 0;

      // -----------------------------------------

      const newSubRows = subRows?.map((item) => {
        const { uid, ratio, originQuality = 1, tax } = item;

        /**子商品--商品数量，子商品数量不支持修改，但有可能大于1*/
        const newSaleQty = computeQuantity(parentSaleQty, originQuality);

        /** ----------子商品-折后(含税)金额（根据分摊比例计算）---------- */
        let newDiscountTotalAmount =
          computeSubGoodsAmountByRatio(pDiscountTotalAmount, ratio) || 0;
        if (lastItem?.uid === uid) {
          // 最后一个非赠品且分摊比例>0的子商品，金额直接使用剩余待分摊的折后金额
          newDiscountTotalAmount = restDiscountTotalAmount;
        } else {
          restDiscountTotalAmount = retainNumberTwoDecimal(
            Number(restDiscountTotalAmount) - Number(newDiscountTotalAmount),
          );
        }

        /** ----------子商品-优惠分摊金额（根据分摊比例计算）---------- */
        let newDiscountAmount = 0;
        if (pDiscountAmount > 0) {
          // 子商品-优惠分摊金额=优惠分摊金额(2位小数)×分摊比例
          newDiscountAmount =
            computeSubGoodsAmountByRatio(pDiscountAmount, ratio) || 0;

          // 处理尾差-如果是最后一个折后金额非0的商品，且不是子商品（优惠总额-已分配金额）
          if (lastItem?.uid === uid) {
            // 最后一个非赠品且分摊比例>0的子商品，优惠分摊金额直接使用剩余待分摊的优惠分摊金额
            newDiscountAmount = restDiscountAmount;
          } else {
            // 更新剩余分摊金额
            restDiscountAmount = retainNumberTwoDecimal(
              Number(restDiscountAmount) - Number(newDiscountAmount),
            );
          }
        }

        /** ----------子商品-折前(含税)金额=(折后(含税)金额+优惠分摊金额)/折扣 [最后一个计算尾差]---------- */
        let newTotalAmount = computeSubGoodsTotalAmount(
          newDiscountTotalAmount,
          newDiscountAmount,
          parentDiscount,
        );
        if (lastItem?.uid === uid) {
          // 最后一个非赠品且分摊比例>0的子商品，折前金额直接使用剩余待分摊的折前金额
          newTotalAmount = restTotalAmount;
        } else {
          restTotalAmount = retainNumberTwoDecimal(
            Number(restTotalAmount) - Number(newTotalAmount),
          );
        }

        /** ----------子商品-折前(含税)单价=折前(含税)金额/数量---------- */
        const newCostAmount = computeCostByTotalAmount(
          newTotalAmount,
          newSaleQty,
        );

        /** ----------子商品-折后(含税)单价=折后(含税)金额/数量---------- */
        const newDiscountCostAmount = computeCostByTotalAmount(
          newDiscountTotalAmount,
          newSaleQty,
        );

        // ----------[开启管税]----------
        /** 子商品-折后不含税单价（根据税率计算）*/
        let newTaxDiscountCostAmount: number | undefined;
        /** 子商品-折后不含税金额 */
        let newTaxDiscountTotalAmount: number | undefined;
        /** 子商品-税额=折后含税金额-折后不含税金额 */
        let newTaxAmount: number | undefined;

        if (openTaxRate) {
          // 子商品的折后不含税单价与金额通过折后含税单价去计算，与分摊比例无关
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            Number(tax) || 0, // 若子商品没有税率，则默认为0，让折后不含税单价金额等于折后含税的
            newSaleQty,
            newDiscountTotalAmount,
          );

          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          newTaxAmount = result.taxAmount;
        }

        return {
          ...item,
          /** 商品数量 */
          saleQty: newSaleQty,
          /** 折扣 */
          discount: parentDiscount,
          /** 优惠分摊金额 */
          discountAmount: newDiscountAmount,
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
        parentSaleQty,
      );

      /** 组合品-税额 */
      const newParentTaxAmount = computeTaxAmount(
        parentDiscountTotalAmount,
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
      computeSubGoodsTotalAmount,
      openTaxRate,
      computeTaxPriceByDiscountCostAmount,
    ],
  );

  /** 组合品-子商品改变时重算逻辑：先重算子商品, 再重算组合品
   * * 注：子商品只支持修改优惠分摊金额&税率
   * * 注：组合品的折后不含税金额等于子商品的折后不含税金额之和; 再通过折后不含税金额去计算折后不含税单价与税额
   */
  const calcBomSubGoodsPrice = useCallback(
    <T extends SaleBillDetailDTO>(
      row: T,
      list: T[],
      changed: CommonRecord,
    ): T[] => {
      const {
        uid,
        saleQty, // 数量
        discount, // 折扣
        discountAmount, // 优惠分摊金额
        costAmount, // 折前(含税)单价
        discountCostAmount, // 折后(含税)单价
        discountTotalAmount, // 折后(含税)金额
        taxDiscountCostAmount, // 折后不含税单价
        taxDiscountTotalAmount, // 折后不含税金额
        taxAmount, // 税额
        tax, // 税率
        isBom,
      } = row;

      // --------------------重算组合品-子商品--------------------
      /** 子商品-优惠分摊金额 */
      let newDiscountAmount = discountAmount;
      /** 子商品-折后(含税)单价 */
      let newDiscountCostAmount = discountCostAmount;
      /** 子商品-折后(含税)金额 */
      let newDiscountTotalAmount = discountTotalAmount;

      /** 子商品-折后不含税单价 */
      let newTaxDiscountCostAmount: number | undefined;
      /** 子商品-折后不含税金额 */
      let newTaxDiscountTotalAmount: number | undefined;
      /** 子商品-税额 */
      let newTaxAmount: number | undefined;
      /** 子商品-税率 */
      let newTax: number | undefined;

      if (openTaxRate) {
        newTaxDiscountCostAmount = taxDiscountCostAmount;
        newTaxDiscountTotalAmount = taxDiscountTotalAmount;
        newTaxAmount = taxAmount;
        newTax = tax;
      }

      if ('discountAmount' in changed) {
        // ---------优惠分摊金额改变---------
        newDiscountAmount = discountAmount;

        // 折后(含税)金额
        newDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
          costAmount,
          saleQty,
          discount,
          newDiscountAmount,
        );

        // 折后(含税)单价
        newDiscountCostAmount = computeDiscountCostAmountByCostAmount(
          costAmount,
          saleQty,
          discount,
          newDiscountAmount,
        );

        if (openTaxRate) {
          const result = computeTaxPriceByDiscountCostAmount(
            newDiscountCostAmount,
            newTax,
            saleQty,
            newDiscountTotalAmount,
          );
          // 折后不含税单价
          newTaxDiscountCostAmount = result.taxDiscountCostAmount;
          // 折后不含税金额
          newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
          // 税额
          newTaxAmount = result.taxAmount;
        }
      } else if ('tax' in changed && openTaxRate && !isBom) {
        // ---------开启管税时 税率改变---------
        newTax = tax;

        const result = computeTaxPriceByDiscountCostAmount(
          newDiscountCostAmount,
          newTax,
          saleQty,
          newDiscountTotalAmount,
        );
        // 折后不含税单价
        newTaxDiscountCostAmount = result.taxDiscountCostAmount;
        // 折后不含税金额
        newTaxDiscountTotalAmount = result.taxDiscountTotalAmount;
        // 税额
        newTaxAmount = result.taxAmount;
      }

      // --------------------重算组合品金额--------------------
      const parent_uid = row[parentFieldName as keyof typeof row];
      /** 组合品信息 */
      const parentRow = list.find((item) => item.uid === parent_uid) as T;
      /** 其他-子商品 */
      const otherSubGoodsList = list?.filter((item) => {
        return item?.[parentFieldName] === parent_uid && item?.uid !== uid;
      });

      /** 组合品-优惠分摊金额 */
      const parentDiscountAmount = retainNumberTwoDecimal(
        otherSubGoodsList?.reduce(
          (pre, next) => Number(pre) + (Number(next?.discountAmount) || 0),
          newDiscountAmount || 0,
        ),
      );

      /** 组合品-折后(含税)金额 */
      const parentDiscountTotalAmount = computeDiscountTotalAmountByCostAmount(
        parentRow?.costAmount,
        parentRow?.saleQty,
        parentRow?.discount,
        parentDiscountAmount,
      );

      /** 组合品-折后(含税)单价 */
      const parentDiscountCostAmount = computeDiscountCostAmountByCostAmount(
        parentRow?.costAmount,
        parentRow?.saleQty,
        parentRow?.discount,
        parentDiscountAmount,
      );

      /** 组合品-折后不含税金额=子商品的折后不含税金额之和 */
      const parentTaxDiscountTotalAmount = retainNumberTwoDecimal(
        otherSubGoodsList.reduce(
          (total, { taxDiscountTotalAmount }) => {
            return total + (Number(taxDiscountTotalAmount) || 0);
          },
          Number(newTaxDiscountTotalAmount) || 0,
        ),
      );

      /** 组合品-折后不含税单价=折后不含税金额/数量 */
      const parentTaxDiscountCostAmount = computeCostByTotalAmount(
        parentTaxDiscountTotalAmount,
        parentRow?.saleQty || 1,
      );

      /** 组合品-税额 */
      const parentTaxAmount = computeTaxAmount(
        parentDiscountTotalAmount,
        parentTaxDiscountTotalAmount,
      );

      const newParentRow = {
        ...parentRow,
        /** 组合品-折后(含税)单价 */
        discountCostAmount: parentDiscountCostAmount,
        /** 组合品-折后(含税)金额 */
        discountTotalAmount: parentDiscountTotalAmount,
        /** 组合品-优惠分摊金额 */
        discountAmount: parentDiscountAmount,
        ...(openTaxRate
          ? {
              /** 组合品-折后不含税单价 */
              taxDiscountCostAmount: parentTaxDiscountCostAmount,
              /** 组合品-折后不含税金额 */
              taxDiscountTotalAmount: parentTaxDiscountTotalAmount,
              /** 组合品-税额 */
              taxAmount: parentTaxAmount,
            }
          : {}),
      };

      return [
        newParentRow,
        {
          ...row,
          /** 子商品-折后(含税)单价 */
          discountCostAmount: newDiscountCostAmount,
          /** 子商品-折后(含税)金额 */
          discountTotalAmount: newDiscountTotalAmount,
          /** 子商品-优惠分摊金额 */
          discountAmount: newDiscountAmount,
          ...(openTaxRate
            ? {
                /** 子商品-折后不含税单价 */
                taxDiscountCostAmount: newTaxDiscountCostAmount,
                /** 子商品-折后不含税金额 */
                taxDiscountTotalAmount: newTaxDiscountTotalAmount,
                /** 子商品-税额 */
                taxAmount: newTaxAmount,
              }
            : {}),
        },
      ];
    },
    [
      computeCostByTotalAmount,
      computeDiscountCostAmountByCostAmount,
      computeDiscountTotalAmountByCostAmount,
      computeTaxAmount,
      computeTaxPriceByDiscountCostAmount,
      openTaxRate,
      parentFieldName,
    ],
  );

  /**批量修改后计算金额 */
  const batchModifyCalcGoodsPrice = useCallback(
    <T extends SaleBillDetailDTO>(
      dataSource: T[],
      name: keyof T,
      value?: number,
      isNotValAutoCalc?: boolean,
    ) => {
      const newList: T[] = [];
      dataSource?.forEach((item) => {
        //批量修改后取消所有赠品标记
        const newItem = {
          ...item,
          [name]: isNotValAutoCalc ? item[name] : value,
        };
        const { isBom, isChild } = newItem;
        if (isBom) {
          //组合品
          const result = calcBomGoodsPrice(newItem, dataSource, {
            [name]: isNotValAutoCalc ? newItem[name] : value,
          });
          newList.push(...result);
        } else if (!isChild) {
          //单品
          const result = calcSingleGoodsPrice(newItem, {
            [name]: isNotValAutoCalc ? newItem[name] : value,
          });
          newList.push(...result);
        }
      });

      return newList;
    },
    [calcBomGoodsPrice, calcSingleGoodsPrice],
  );
  /**重算所有金额 */
  const reCalcAllGoodsPrice = useCallback(
    <T extends SaleBillDetailDTO>(goodsList: T[]) => {
      const newList: T[] = [];
      goodsList.forEach((item) => {
        const { isBom, isChild, costAmount } = item;

        if (isBom) {
          //组合品
          const result = calcBomGoodsPrice(item, goodsList, {
            costAmount,
          });
          newList.push(...result);
        } else if (!isChild) {
          //单品
          const result = calcSingleGoodsPrice(item, { costAmount });
          newList.push(...result);
        }
      });
      return newList;
    },
    [calcBomGoodsPrice, calcSingleGoodsPrice],
  );

  /** 列表合计
   * * 未开启管税：折前金额、折后金额、数量、优惠分摊金额
   * * 开启管税：折前含税金额、折后含税金额、折后不含税金额、税额、数量、优惠分摊金额
   */
  const calcSummaryData = useCallback(
    <T extends SaleBillDetailDTO>(list: T[]): SalesBillSummaryDataType => {
      const total = list.reduce(
        (acc, item) => {
          const zeroAmount = item.isChild || item.isGift;
          const currentTotalAmount = retainNumberTwoDecimal(
            zeroAmount ? 0 : Number(item.totalAmount) || 0,
          );
          const currentDiscountTotalAmount = retainNumberTwoDecimal(
            zeroAmount ? 0 : Number(item.discountTotalAmount) || 0,
          );
          const currentDiscountAmount = retainNumberTwoDecimal(
            zeroAmount ? 0 : Number(item.discountAmount) || 0,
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
            saleQty:
              Number(acc.saleQty) +
              (item.isChild ? 0 : Number(item.saleQty) || 0),
            /** 优惠分摊金额 */
            discountAmount: Number(acc.discountAmount) + currentDiscountAmount,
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
          };
        },
        {
          saleQty: 0,
          discountAmount: 0,
          totalAmount: 0,
          discountTotalAmount: 0,
          taxDiscountTotalAmount: 0,
          taxAmount: 0,
        },
      );

      return {
        /** 数量 */
        saleQty:
          total.saleQty === 0
            ? DEFAULT_COUNT
            : retainNumberTwoDecimal(total.saleQty),
        /** 优惠分摊金额 */
        discountAmount:
          total.discountAmount === 0
            ? DEFAULT_AMOUNT
            : retainNumberTwoDecimal(total.discountAmount),
        /** 折前(含税)金额 */
        totalAmount:
          total.totalAmount === 0
            ? DEFAULT_AMOUNT
            : retainNumberTwoDecimal(total.totalAmount),
        /** 折后(含税)金额 */
        discountTotalAmount:
          total.discountTotalAmount === 0
            ? DEFAULT_AMOUNT
            : retainNumberTwoDecimal(total.discountTotalAmount),
        ...(openTaxRate
          ? {
              /** 折后不含税金额 */
              taxDiscountTotalAmount:
                total.taxDiscountTotalAmount === 0
                  ? DEFAULT_AMOUNT
                  : retainNumberTwoDecimal(total.taxDiscountTotalAmount),
              /** 税额 */
              taxAmount:
                total.taxAmount === 0
                  ? DEFAULT_AMOUNT
                  : retainNumberTwoDecimal(total.taxAmount),
            }
          : {}),
      };
    },
    [openTaxRate],
  );

  const calcPriceByFormula = useCallback(
    async <T extends SaleBillDetailDTO>(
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
        // --- 新增的代码开始 ---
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
            // 可选：如果后端顺序与前端顺序不同，可能需要更复杂的匹配逻辑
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

      if (res.success && res.data && res.data?.detailList?.length) {
        const { detailList = [] } = res.data;
        detailList.forEach((item) => {
          if (item.price) {
            priceMap.set(item.skuId, item.price);
          } else {
            priceMap.set(item.skuId, undefined);
          }
        });

        const dataSource = list.map((item) => {
          if (priceMap.get(item.skuId)) {
            // 如果 Map 中有相应的 skuId，更新 costAmount
            const price = priceMap.get(item.skuId);

            item[fieldName] = price;
          }
          return item;
        });
        const newList = batchModifyCalcGoodsPrice(
          dataSource,
          fieldName,
          undefined,
          true,
        );

        return newList;
      }
    },

    [
      batchModifyCalcGoodsPrice,
      mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice,
    ],
  );
  /** 保存时处理商品列表参数
   * * 金额字段需保留2位小数
   * * 开启管税时：需计算折前不含税单价和折前不含税金额传参
   */
  const formatGoodsListPriceParams = useCallback(
    <T extends SaleBillDetailDTO>(list: T[]): T[] => {
      const newList = list.map((item) => {
        const {
          saleQty,
          costAmount,
          totalAmount,
          discountTotalAmount,
          taxDiscountCostAmount,
          taxDiscountTotalAmount,
          taxAmount,
          tax,
          extJson,
          taxRate, // 保存时不传此字段
          ...rest
        } = item;

        /** 折后(含税)金额 */
        const newDiscountTotalAmount = Number(discountTotalAmount);
        /** 折前(含税)金额 */
        const newTotalAmount = Number(totalAmount);
        /** 折后不含税金额 */
        const newTaxDiscountTotalAmount = Number(taxDiscountTotalAmount);
        /** 税额 */
        const newTaxAmount = Number(taxAmount);

        /** 折前不含税单价 */
        let taxCostAmount: number | undefined;
        /** 折前不含税金额 */
        let taxTotalAmount: number | undefined;
        if (openTaxRate && isValidNumber(costAmount)) {
          // 开启管税
          const newTax = Number(tax) || 0;
          // 折前不含税单价保留多位小数用来计算金额
          taxCostAmount = Number(costAmount) / (1 + newTax / 100);
          // 折前不含税金额
          taxTotalAmount = taxCostAmount * Number(saleQty);
        }

        const newExtJson = parseJSON<CommonRecord>(extJson) || {};
        if (openTaxRate && !item?.isBom) {
          // 开启管税 且 非组合品
          newExtJson.tax = tax;
        }

        return {
          ...rest,
          /** 数量 */
          saleQty,
          /** 折前(含税)单价 */
          costAmount,
          /** 折前(含税)金额 */
          totalAmount: Number.isNaN(newTotalAmount)
            ? totalAmount
            : retainNumberTwoDecimal(newTotalAmount),
          /** 折后(含税)金额 */
          discountTotalAmount: Number.isNaN(newDiscountTotalAmount)
            ? discountTotalAmount
            : retainNumberTwoDecimal(newDiscountTotalAmount),
          /** 商品额外信息(开启管税时税率传到这里) */
          extJson: JSON.stringify(newExtJson),
          ...(openTaxRate
            ? {
                /** 税率 */
                ...(item?.isBom ? {} : { tax }),
                /** 折前不含税单价 */
                taxCostAmount:
                  isNil(taxCostAmount) || Number.isNaN(taxCostAmount)
                    ? taxCostAmount
                    : retainNumberFourDecimalV2(taxCostAmount),
                /** 折前不含税金额 */
                taxTotalAmount:
                  isNil(taxTotalAmount) || Number.isNaN(taxTotalAmount)
                    ? taxTotalAmount
                    : retainNumberTwoDecimal(taxTotalAmount),
                /** 折后不含税单价 */
                taxDiscountCostAmount,
                /** 折后不含税金额 */
                taxDiscountTotalAmount: Number.isNaN(newTaxDiscountTotalAmount)
                  ? newTaxDiscountTotalAmount
                  : retainNumberTwoDecimal(newTaxDiscountTotalAmount),
                /** 税额 */
                taxAmount: Number.isNaN(newTaxAmount)
                  ? newTaxAmount
                  : retainNumberTwoDecimal(newTaxAmount),
              }
            : {}),
        } as T;
      });

      return newList;
    },
    [openTaxRate],
  );

  return {
    calcSingleGoodsPrice,
    calcBomGoodsPrice,
    calcBomSubGoodsPrice,
    batchModifyCalcGoodsPrice,
    reCalcAllGoodsPrice,
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
  };
};
