import { add, divide, isNil, multiply } from 'lodash-es';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { NO_GLOBAL_COST_AUTH_TEXT } from './constants/auth';

// 组合品业务场景相关utils方法
/**
 * 分摊项目接口
 */
export interface ApportionmentItem {
  /** 金额 */
  amount: number;
  /** 是否为赠品 */
  gift?: boolean;
  /** 其他属性 */
  [key: string]: unknown;
}

/**
 * 分摊结果接口
 */
export type ApportionmentResult<T extends ApportionmentItem> = T & {
  /** 分摊比例 */
  apportionmentRatio: number;
};

/**
 * 取尾差算法计算分摊比例
 * 使用最后一个非赠品项目承担尾差，确保总和为100%
 *
 * @param items 分摊项目数组
 * @param totalAmount 总金额
 * @returns 包含分摊比例的项目数组
 *
 * @example
 * ```ts
 * const items = [
 *   { amount: 33.33, gift: false },
 *   { amount: 33.33, gift: false },
 *   { amount: 33.34, gift: false }
 * ];
 *
 * const result = calculateApportionmentRatio(items, 100);
 * // 结果: [
 * //   { amount: 33.33, gift: false, apportionmentRatio: 33.33 },
 * //   { amount: 33.33, gift: false, apportionmentRatio: 33.33 },
 * //   { amount: 33.34, gift: false, apportionmentRatio: 33.34 }
 * // ]
 * ```
 */
export function calculateApportionmentRatio<T extends ApportionmentItem>(
  items: T[],
  totalAmount: number,
): ApportionmentResult<T>[] {
  // 如果总金额为0，所有项目比例都为0
  if (totalAmount === 0) {
    return items.map((item) => ({
      ...item,
      apportionmentRatio: 0,
    }));
  }

  // 计算每个项目的比例
  const ratios = items.map((item) => {
    if (item.gift || !item.amount) {
      return 0;
    }

    const PERCENTAGE_BASE = 100;
    return (Number(item.amount) / totalAmount) * PERCENTAGE_BASE;
  });

  // 使用系统提供的精度函数四舍五入到2位小数
  const roundedRatios = ratios.map((ratio) => retainNumberTwoDecimal(ratio));

  // 计算总和
  const sum = roundedRatios.reduce((acc, ratio) => add(acc, ratio), 0);

  // 计算尾差
  const PERCENTAGE_TOTAL = 100;
  const tailDifference = PERCENTAGE_TOTAL - sum;

  // 找到最后一个非赠品项目
  let lastNonGiftIndex = -1;
  for (let i = items.length - 1; i >= 0; i--) {
    if (!items[i].gift && items[i].amount) {
      lastNonGiftIndex = i;
      break;
    }
  }

  // 应用尾差到最后一个非赠品项目
  const finalRatios = [...roundedRatios];
  if (lastNonGiftIndex >= 0) {
    finalRatios[lastNonGiftIndex] = add(
      finalRatios[lastNonGiftIndex],
      tailDifference,
    );
  }

  return items.map((item, index) => ({
    ...item,
    apportionmentRatio: retainNumberTwoDecimal(finalRatios[index]),
  }));
}

// 常量定义
const PERCENTAGE_DIVISOR = 100;
const PRICE_DECIMAL_PLACES = 4;

/**
 * 组合商品根据分摊比例计算单价
 * @param distributionPrice 组合商品分销价
 * @param apportionmentRatio 分摊比例
 * @param goodsNum 商品数量
 * @returns 单价
 */
export const calculateUnitPrice = (
  distributionPrice: number,
  apportionmentRatio: number,
  goodsNum: number,
) => {
  return (distributionPrice * apportionmentRatio) / goodsNum;
};

/**
 * 组合商品明细单价计算接口
 */
export interface CombinationGoodsDetailItem {
  /** 分摊比例 */
  apportionmentRatio?: number;
  /** 商品数量 */
  goodsNum: number | string;
  /** 单价 */
  unitPrice?: number | string;
}

/**
 * 使用尾差法计算组合商品明细单价
 * 分摊比例为0的商品，单价为0
 * 其余商品按照分摊比例计算，最后一个分摊比例不为0的商品使用尾差法
 *
 * @param goodsDetails 组合商品明细列表
 * @param distributionPrice 组合商品分销价
 * @returns 处理后的商品明细列表（包含计算后的单价）
 */
export const calculateCombinationGoodsPrice = <
  T extends CombinationGoodsDetailItem,
>(
  goodsDetails: T[] | undefined,
  distributionPrice: number | string,
): T[] => {
  if (!goodsDetails || goodsDetails.length === 0) {
    return [];
  }

  // 如果组合品分销价无权限，子品单价也显示无权限字符串
  if (distributionPrice === NO_GLOBAL_COST_AUTH_TEXT) {
    return goodsDetails.map((item) => ({
      ...item,
      unitPrice: NO_GLOBAL_COST_AUTH_TEXT,
    }));
  }

  const totalDistributionPrice = Number(distributionPrice) || 0;

  // 复制数据并添加计算后的单价
  const processedData = goodsDetails.map((item) => ({
    ...item,
  }));

  // 找出所有分摊比例不为0的商品
  const nonZeroRatioItems = processedData.filter(
    (item) =>
      !isNil(item.apportionmentRatio) && Number(item.apportionmentRatio) !== 0,
  );

  if (nonZeroRatioItems.length === 0) {
    // 如果没有分摊比例不为0的商品，返回原数据
    return processedData;
  }

  // 计算前n-1个商品的单价和总价
  let accumulatedTotalPrice = 0;

  nonZeroRatioItems.forEach((item, idx) => {
    const goodsNum = Number(item.goodsNum) || 1;

    if (idx < nonZeroRatioItems.length - 1) {
      // 前n-1个商品按分摊比例计算
      // 单价=组合商品分销价*明细商品分摊比例/明细商品数量，单价保留 4 位小数
      const unitPrice = divide(
        multiply(
          totalDistributionPrice,
          Number(item.apportionmentRatio) / PERCENTAGE_DIVISOR,
        ),
        goodsNum,
      );

      const finalUnitPrice = isNaN(unitPrice)
        ? 0
        : Number(unitPrice.toFixed(PRICE_DECIMAL_PLACES));
      item.unitPrice = finalUnitPrice;

      // 累加总价（单价 * 数量）
      accumulatedTotalPrice += multiply(finalUnitPrice, goodsNum);
    } else {
      // 最后一个商品使用尾差法
      // 剩余总价 = 组合商品分销价 - 前面商品的总价
      const remainingTotalPrice =
        totalDistributionPrice - accumulatedTotalPrice;
      const unitPrice = divide(remainingTotalPrice, goodsNum);
      item.unitPrice = isNaN(unitPrice)
        ? 0
        : Number(unitPrice.toFixed(PRICE_DECIMAL_PLACES));
    }
  });

  return processedData;
};
