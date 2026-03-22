import { useCallback } from 'react';
import {
  retainFixedDecimalPlaces,
  retainNumberFourDecimalV2,
  retainNumberSixDecimal,
  retainNumberTwoDecimal,
} from '@slt/base-utils';
import { isValidNumber } from '@slt/utils';
import { isNil } from 'lodash-es';

/**
 * 单据公共计算基础公式-折前单价、折前金额、折扣、折后单价、折后金额
 * 适用于：
 * 采购类：采购入库单、采购订单、采购退货单
 * 销售类：销售出库单、销售退货单
 * 注：开启管税时，含税单价及金额字段与原来一致(折前单价-->含税单价; 折前金额-->含税金额; 折后单价-->折后含税单价; 折后金额-->折后含税金额)
 */
export const useCalculationFormula = () => {
  /**
   * 金额=单价*数量
   * * 未开启管税：折前金额、折后金额
   * * 开启管税：含税金额、折后含税金额、折后不含税金额
   * * 注：录入数量有概率出现小数问题
   * */
  const computeTotalByCostAmount = useCallback(
    (costAmount?: number, quantity?: number) => {
      const validCostAmount = isValidNumber(costAmount);
      const validQuantity = isValidNumber(quantity);

      if (validCostAmount && validQuantity) {
        return retainNumberFourDecimalV2(
          Number(costAmount) * Math.round(Number(quantity)),
        );
      }
    },
    [],
  );

  /** 单价=金额/数量
   * * 未开启管税：折前单价、折后单价
   * * 开启管税：含税单价、折后含税单价、折后不含税单价
   * * 注：录入数量有概率出现小数问题
   */
  const computeCostByTotalAmount = useCallback(
    (totalAmount?: number, quantity?: number, isRetain = true) => {
      const validPrice = isValidNumber(totalAmount);
      const validQuantity = isValidNumber(quantity);

      if (validPrice && validQuantity) {
        const newQuantity = Math.round(Number(quantity) || 0);
        if (newQuantity === 0) {
          return 0;
        }

        return isRetain
          ? retainNumberFourDecimalV2(Number(totalAmount) / newQuantity)
          : Number(totalAmount) / newQuantity;
      }
    },
    [],
  );

  /**
   * 折后(含税)单价=(折前(含税)单价*数量*折扣-优惠分摊金额)/数量
   * 注：录入数量有概率出现小数问题
   * @param costAmount 折前单价
   * @param quantity 数量
   * @param discount 折扣
   * @param discountAmount 优惠分摊金额
   */
  const computeDiscountCostAmountByCostAmount = useCallback(
    (
      costAmount?: number,
      quantity?: number,
      discount?: number,
      discountAmount?: number,
    ) => {
      const validCostAmount = isValidNumber(costAmount);
      const validQuantity = isValidNumber(quantity);
      const validDiscount = isValidNumber(discount);

      if (validCostAmount && validQuantity && validDiscount) {
        const newQuantity = Math.round(Number(quantity));
        if (newQuantity === 0) {
          return 0;
        }

        /** 折前单价 * 折扣 * 数量 */
        const result = Number(costAmount) * Number(discount) * newQuantity;

        return retainNumberFourDecimalV2(
          (result - (Number(discountAmount) || 0)) / newQuantity,
        );
      }
    },
    [],
  );

  /**
   * 折后金额=折前金额*折扣-优惠分摊金额
   */
  const computeDiscountTotalAmountByTotalAmount = useCallback(
    (
      totalAmount?: number,
      discount?: number,
      discountAmount?: number,
      isRetain = true,
    ) => {
      const validTotalAmount = isValidNumber(totalAmount);
      const validDiscount = isValidNumber(discount);

      if (validTotalAmount && validDiscount) {
        const newDiscountAmount = Number(discountAmount) || 0;
        const result =
          Number(totalAmount) * Number(discount) - newDiscountAmount;
        return isRetain ? retainNumberFourDecimalV2(result) : result;
      }
    },
    [],
  );

  /**
   * 折后(含税)金额=折前(含税)单价*数量*折扣-优惠分摊金额
   */
  const computeDiscountTotalAmountByCostAmount = useCallback(
    (
      costAmount?: number,
      quantity?: number,
      discount?: number,
      discountAmount?: number,
      isRetain = true,
    ) => {
      if (
        isValidNumber(costAmount) &&
        isValidNumber(quantity) &&
        isValidNumber(discount)
      ) {
        const newDiscountAmount = Number(discountAmount) || 0;
        const res = Number(costAmount) * Number(quantity) * Number(discount);
        return isRetain
          ? retainNumberFourDecimalV2(res - newDiscountAmount)
          : res - newDiscountAmount;
      }
    },
    [],
  );

  /** 折扣
   * * 未开启管税：折扣=(折后金额+优惠分摊金额)/折前金额
   * * 开启管税：折扣=(折后含税金额+优惠分摊金额)/含税金额
   * * 注：即使isRetain为false也要保留8位小数，防止精度问题
   */
  const computeDiscountByDiscountTotalAmount = useCallback(
    (
      discountTotalAmount?: number,
      totalAmount?: number,
      discountAmount?: number,
      isRetain = true,
    ) => {
      const validDiscountTotalAmount = isValidNumber(discountTotalAmount);
      const validTotalAmount = isValidNumber(totalAmount);
      const newDiscountTotalAmount = Number(discountTotalAmount);
      const newTotalAmount = Number(totalAmount);

      if (newDiscountTotalAmount === 0 && newTotalAmount === 0) {
        // 折前后金额、折前金额均为0，折扣重置为1
        return 1;
      } else if (
        validDiscountTotalAmount &&
        validTotalAmount &&
        newTotalAmount !== 0
      ) {
        const newDiscountAmount = Number(discountAmount) || 0;
        const result =
          (newDiscountTotalAmount + newDiscountAmount) / newTotalAmount;
        return isRetain
          ? retainNumberTwoDecimal(result)
          : retainFixedDecimalPlaces(result, 8);
      }
    },
    [],
  );

  /** 折扣
   * * 未开启管税：折扣=(折后单价*数量+优惠分摊金额)/折前金额
   * * 开启管税：折扣=(折后含税单价*数量+优惠分摊金额)/含税金额
   * * 注：即使isRetain为false也要保留8位小数，防止精度问题
   */
  const computeDiscountByDiscountCostAmount = useCallback(
    (
      discountCostAmount?: number,
      quantity?: number,
      totalAmount?: number,
      discountAmount?: number,
      isRetain = true,
    ) => {
      const validDiscountCostAmount = isValidNumber(discountCostAmount);
      const validQuantity = isValidNumber(quantity);
      const validTotalAmount = isValidNumber(totalAmount);

      if (validDiscountCostAmount && validQuantity && validTotalAmount) {
        const newDiscountCostAmount = Number(discountCostAmount);
        const newQuantity = Number(quantity);
        const newTotalAmount = Number(totalAmount);
        const newDiscountAmount = Number(discountAmount) || 0;

        if (newDiscountCostAmount === 0 && newTotalAmount === 0) {
          // 折前后金额、折前金额均为0，折扣重置为1
          return 1;
        } else if (newTotalAmount !== 0) {
          const result =
            (newDiscountCostAmount * newQuantity + newDiscountAmount) /
            newTotalAmount;
          return isRetain
            ? retainNumberTwoDecimal(result)
            : retainFixedDecimalPlaces(result, 8);
        }
      }
    },
    [],
  );

  /** 计算子商品数量 */
  const computeQuantity = useCallback(
    (parentQuantity?: number, subQuantity?: number) => {
      const validParentQuantity = isValidNumber(parentQuantity);
      const validSubQuantity = isValidNumber(subQuantity);

      if (validParentQuantity && validSubQuantity) {
        return Number(parentQuantity) * Number(subQuantity);
      }
    },
    [],
  );

  /**
   * 子商品金额=组合品金额*子商品分摊比例
   * * 未开启管税：折前金额、折后金额、优惠分摊金额
   * * 开启管税：折前含税金额、折后含税金额、折后不含税金额、优惠分摊金额
   */
  const computeSubGoodsAmountByRatio = useCallback(
    (price?: number, ratio = 0) => {
      const validPrice = isValidNumber(price);
      const validRatio = isValidNumber(ratio);

      if (validPrice && validRatio) {
        const newRatio = retainNumberFourDecimalV2(Number(ratio) / 100);
        return retainNumberTwoDecimal(Number(price) * newRatio || 0);
      }
    },
    [],
  );

  /**
   * 子商品折前金额(2位小数)=(子商品折后金额+优惠分摊金额)/折扣
   * @description 这里子商品的折后金额为2位小数，折扣为组合品的折扣
   */
  const computeSubGoodsTotalAmount = useCallback(
    (
      discountTotalAmount?: number,
      discountAmount?: number,
      discount?: number,
    ) => {
      const validDiscountAmount = isValidNumber(discountAmount);
      const validDiscount = isValidNumber(discount);

      if (validDiscountAmount && validDiscount) {
        const newDiscount = Number(discount) || 0;
        if (newDiscount === 0) {
          return 0;
        }

        const sum = Number(discountTotalAmount) + (Number(discountAmount) || 0);
        return retainNumberTwoDecimal(sum / newDiscount);
      }
    },
    [],
  );

  /**
   * 折后金额=折后金额+优惠分摊金额
   * 折后金额=折后金额-优惠分摊金额
   */
  const computeAmountWithDiscountAmount = useCallback(
    (type: '+' | '-', costAmount?: number, apportionAmount?: number) => {
      const validCostAmount = isValidNumber(costAmount);
      if (validCostAmount) {
        const newCostAmount = Number(costAmount);
        const newApportionAmount = Number(apportionAmount) || 0;

        return type === '+'
          ? newCostAmount + newApportionAmount
          : newCostAmount - newApportionAmount;
      }
    },
    [],
  );

  /**
   * 折后不含税单价=折后含税单价/(1+税率)
   * 注: 传入的税率应转换为百分比后计算
   * 注：即使isRetain为false也要保留8位小数，防止精度问题
   */
  const computeTaxDiscountCostAmount = useCallback(
    (cost?: number, tax?: number, isRetain = true) => {
      if (isValidNumber(cost)) {
        const newTax = Number(tax) || 0;
        const result = Number(cost) / (1 + newTax / 100);
        return isRetain
          ? retainNumberFourDecimalV2(result)
          : retainFixedDecimalPlaces(result, 8);
      }
    },
    [],
  );

  /**
   * 折后不含税金额=折后不含税单价*数量
   * * 税率为0时，折后不含税金额=折后含税金额，不再用折后不含税单价计算
   */
  const computeTaxDiscountTotalAmount = useCallback(
    (
      cost?: number,
      quantity?: number,
      tax?: number,
      discountTotalAmount?: number,
    ) => {
      const newTax = Number(tax) || 0;
      if (newTax === 0) {
        return isNil(discountTotalAmount)
          ? discountTotalAmount
          : retainNumberTwoDecimal(discountTotalAmount);
      } else if (isValidNumber(cost) && isValidNumber(quantity)) {
        return retainNumberTwoDecimal(Number(cost) * Number(quantity));
      }
    },
    [],
  );

  /**
   * 税额=折后含税金额-折后不含税金额
   */
  const computeTaxAmount = useCallback(
    (discountTotalAmount?: number, taxDiscountTotalAmount?: number) => {
      if (
        isValidNumber(discountTotalAmount) &&
        isValidNumber(taxDiscountTotalAmount)
      ) {
        const newDiscountTotalAmount = retainNumberTwoDecimal(
          Number(discountTotalAmount),
        );
        const newTaxDiscountTotalAmount = retainNumberTwoDecimal(
          Number(taxDiscountTotalAmount),
        );

        return retainNumberTwoDecimal(
          newDiscountTotalAmount - newTaxDiscountTotalAmount,
        );
      }
    },
    [],
  );

  /** 折前(含税)单价=折后金额/数量/折扣
   * * 注：修改折后金额 && 折前(含税)单价为0或为空时使用
   */
  const computeCostAmount = useCallback(
    (discountTotalAmount?: number, quantity?: number, discount?: number) => {
      const newTotal = Number(discountTotalAmount);
      const newQuantity = Number(quantity);
      const newDiscount = Number(discount);

      const allValidNumber =
        isValidNumber(newTotal) &&
        isValidNumber(newQuantity) &&
        isValidNumber(newDiscount);

      if (allValidNumber && newQuantity !== 0 && newDiscount !== 0) {
        return retainNumberFourDecimalV2(newTotal / newQuantity / newDiscount);
      }
    },
    [],
  );

  /** 折前(含税)金额=(折后金额/数量/折扣)*数量=折后金额/折扣
   * * 注：修改折后金额 && 折前(含税)单价为0或为空时使用
   */
  const computeTotalAmountByDiscountTotalAmount = useCallback(
    (discountTotalAmount?: number, discount?: number) => {
      const newTotal = Number(discountTotalAmount);
      const newDiscount = Number(discount);

      const allValidNumber =
        isValidNumber(newTotal) && isValidNumber(newDiscount);

      if (allValidNumber && newDiscount !== 0) {
        return retainNumberFourDecimalV2(newTotal / newDiscount);
      }
    },
    [],
  );

  const computeAllWeight = useCallback(
    (purchaseQty?: string | number, weight?: string | number) => {
      if (!isNil(purchaseQty) && !isNil(weight)) {
        return retainNumberSixDecimal(Number(purchaseQty) * Number(weight));
      } else {
        return undefined;
      }
    },
    [],
  );

  /** 计算折后不含税单价、折后不含税金额、税额
   * * 注：不含税单价、金额、税额的计算顺序及公式是一样的，所以整合起来
   */
  const computeTaxPriceByDiscountCostAmount = useCallback(
    (
      /** 折后(含税)单价 */
      discountCostAmount?: number,
      /** 税率 */
      tax?: number,
      /** 数量 */
      quantity?: number,
      /** 折后(含税)金额 */
      discountTotalAmount?: number,
    ) => {
      // 折后不含税单价(保留8位小数)
      const newTaxDiscountCostAmount = computeTaxDiscountCostAmount(
        discountCostAmount,
        tax,
        false,
      );

      // 折后不含税金额(用保留8位的单价计算)
      const newTaxDiscountTotalAmount = computeTaxDiscountTotalAmount(
        newTaxDiscountCostAmount,
        quantity,
        tax,
        discountTotalAmount,
      );

      // 税额
      const newTaxAmount = computeTaxAmount(
        discountTotalAmount,
        newTaxDiscountTotalAmount,
      );

      return {
        /** 折后不含税单价 */
        taxDiscountCostAmount: !isNil(newTaxDiscountCostAmount)
          ? retainNumberFourDecimalV2(newTaxDiscountCostAmount)
          : newTaxDiscountCostAmount,
        /** 折后不含税金额 */
        taxDiscountTotalAmount: newTaxDiscountTotalAmount,
        /** 税额 */
        taxAmount: newTaxAmount,
      };
    },
    [
      computeTaxAmount,
      computeTaxDiscountCostAmount,
      computeTaxDiscountTotalAmount,
    ],
  );

  /**计算箱数(数量/箱规，向下取整) */
  const computeBoxNum = useCallback(
    (purchaseQty?: string | number, boxSpecs?: string | number) => {
      if (!isNil(purchaseQty) && !isNil(boxSpecs)) {
        return Math.floor(Number(purchaseQty) / Number(boxSpecs));
      } else {
        return undefined;
      }
    },
    [],
  );

  /**计算散件数 (数量除以箱规后的余数) */
  const computePartNum = useCallback(
    (purchaseQty?: string | number, boxNum?: string | number) => {
      if (!isNil(purchaseQty) && !isNil(boxNum)) {
        return Math.floor(Number(purchaseQty) % Number(boxNum));
      } else {
        return undefined;
      }
    },
    [],
  );

  return {
    computeBoxNum,
    computePartNum,
    computeAllWeight,
    /** 计算子商品数量 */
    computeQuantity,
    /** 金额=单价*数量 */
    computeTotalByCostAmount,
    /** 单价=金额/数量 */
    computeCostByTotalAmount,
    /** 折扣=(折后[含税]金额+优惠分摊金额)/折前金额 */
    computeDiscountByDiscountTotalAmount,
    /** 折扣=(折后[含税]单价*数量+优惠分摊金额)/折前[含税]金额 */
    computeDiscountByDiscountCostAmount,
    /** 折后[含税]单价=(折前[含税]单价* 数量*折扣-优惠分摊金额)/数量 */
    computeDiscountCostAmountByCostAmount,
    /** 子商品金额=组合品金额*子商品分摊比例 */
    computeSubGoodsAmountByRatio,
    /** 折后金额=折后金额+-优惠分摊金额 */
    computeAmountWithDiscountAmount,
    /** 折后[含税]金额=折前[含税]金额*折扣-优惠分摊金额 */
    computeDiscountTotalAmountByTotalAmount,
    /** 折后[含税]金额=折前[含税]单价* 数量*折扣-优惠分摊金额 */
    computeDiscountTotalAmountByCostAmount,
    /** 子商品折前[含税]金额(2位小数)=(子商品折后[含税]金额+优惠分摊金额)/折扣 */
    computeSubGoodsTotalAmount,
    /** 税额=折后含税金额-折后不含税金额 */
    computeTaxAmount,
    /** 折后不含税单价=折后含税单价/(1+税率) */
    computeTaxDiscountCostAmount,
    /** 折后不含税金额=折后不含税单价*数量 */
    computeTaxDiscountTotalAmount,
    /** 折前[含税]单价=折后[含税]金额/数量/折扣 */
    computeCostAmount,
    /** 折前[含税]金额=折后[含税]金额/折扣 */
    computeTotalAmountByDiscountTotalAmount,
    /** 计算折后不含税单价、折后不含税金额、税额 */
    computeTaxPriceByDiscountCostAmount,
  };
};
