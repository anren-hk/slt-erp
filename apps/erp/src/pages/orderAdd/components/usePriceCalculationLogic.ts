import { type FormInstance } from '@slt/base-ui';
import { correctNumPrecision, retainNumberTwoDecimal } from '@slt/base-utils';
import type { SaleOrderDetailRequest } from '@slt/services';
import { isValidNumber } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback } from 'react';

/**
 * @description 数值精度处理: 使用10000精度，四舍五入移除4位精度的问题
 * @example
 * retainNumberFourDecimalV2(19.24995) --> 19.25
 * retainNumberFourDecimalV2(19.24991) --> 19.2499
 */
const retainNumberFourDecimalV2 = (num: number): number => {
  return Math.round(+correctNumPrecision(num) + 'e' + 4) / Math.pow(10, 4);
};

export const usePriceCalculationLogic = (form: FormInstance) => {
  /** 折后单价=(折前单价*数量*折扣-优惠分摊)/数量 */
  const calculatePrice = useCallback(
    (
      originalPrice?: number,
      goodsNum?: number,
      discountRate?: number,
      discountAmount?: number,
    ) => {
      if (isNil(originalPrice) || isNil(goodsNum) || isNil(discountRate)) {
        return undefined;
      }

      const newGoodsNum = Number(goodsNum) || 0;
      if (newGoodsNum === 0) {
        // 商品数量为0时，折后单价改为0
        return 0;
      }

      const newOriginalPrice = Number(originalPrice); // 折前单价，可为0
      const newDiscountRate = Number(discountRate); // 折扣，可为0
      const newQuantity = Math.round(newGoodsNum);

      /** 折前单价*数量*折扣 */
      const product = newOriginalPrice * newQuantity * newDiscountRate;
      return retainNumberFourDecimalV2(
        (product - (Number(discountAmount) || 0)) / newQuantity || 0,
      );
    },
    [],
  );

  /** 折扣=(折后金额+优惠分摊金额)/(折前单价*数量) */
  const calculateDiscountRate = useCallback(
    (
      goodsAmount?: number,
      discountAmount?: number,
      originalPrice?: number,
      goodsNum?: number,
      isRetain = true,
    ) => {
      if (isNil(originalPrice) || isNil(goodsNum) || isNil(goodsAmount)) {
        return undefined;
      }

      const newGoodsAmount = Number(goodsAmount) || 0; // 折后金额，可为0
      const newOriginalPrice = Number(originalPrice);
      const newGoodsNum = Number(goodsNum);

      if (newOriginalPrice === 0 || newGoodsNum === 0) {
        // 折前单价或数量为0时，折扣为0
        return 0;
      }

      const result =
        (newGoodsAmount + (Number(discountAmount) || 0)) /
        (newOriginalPrice * newGoodsNum);
      return isRetain ? retainNumberFourDecimalV2(result) : result;
    },
    [],
  );

  /** 折后金额=折前单价*数量*折扣-优惠分摊 */
  const calculateGoodsAmount = useCallback(
    (
      originalPrice?: number,
      goodsNum?: number,
      discountRate?: number,
      discountAmount?: number,
    ) => {
      if (isNil(originalPrice) || isNil(goodsNum) || isNil(discountRate)) {
        return undefined;
      }

      const newOriginalPrice = Number(originalPrice); // 折前单价，可为0
      const newGoodsNum = Number(goodsNum); // 数量，可为0
      const newDiscountRate = Number(discountRate); // 折扣，可为0

      /** 折前单价*数量*折扣 */
      const product = newOriginalPrice * newGoodsNum * newDiscountRate;
      return retainNumberFourDecimalV2(product - (Number(discountAmount) || 0));
    },
    [],
  );

  /**
   * 折后单价=折后金额/数量
   * * 注：修改折后金额 && 折前单价为0或为空时使用
   * * 注：录入数量有概率出现小数问题
   */
  const calculatePriceV2 = useCallback(
    (discountTotalAmount?: number, quantity?: number) => {
      const validDiscountTotalAmount = isValidNumber(discountTotalAmount);
      const validQuantity = isValidNumber(quantity);

      if (validDiscountTotalAmount && validQuantity) {
        const newQuantity = Math.round(Number(quantity));
        if (newQuantity === 0) {
          return 0;
        }

        return retainNumberFourDecimalV2(
          Number(discountTotalAmount) / newQuantity || 0,
        );
      }
    },
    [],
  );

  /** 折前(含税)单价=折后金额/数量/折扣
   * * 注：修改折后金额 && 折前单价为0或为空时使用
   */
  const calculateOriginalPrice = useCallback(
    (goodsAmount?: number, goodsNum?: number, discount?: number) => {
      const newGoodsAmount = Number(goodsAmount);
      const newGoodsNum = Number(goodsNum);
      const newDiscount = Number(discount);

      const allValidNumber =
        isValidNumber(newGoodsAmount) &&
        isValidNumber(newGoodsNum) &&
        isValidNumber(newDiscount);

      if (allValidNumber && newGoodsNum !== 0 && newDiscount !== 0) {
        return retainNumberFourDecimalV2(
          newGoodsAmount / newGoodsNum / newDiscount,
        );
      }
    },
    [],
  );

  const calculateNewItem = useCallback(
    (params: {
      item: SaleOrderDetailRequest;
      record: SaleOrderDetailRequest;
      key: string;
      changedValue: number;
      sumGoodsAmount: number;
    }) => {
      const { item, record, key, changedValue, sumGoodsAmount } = params;
      const {
        goodsNum,
        // price,
        originalPrice,
        purchasePrice,
        giftFlag,
        discountRate,
        discountedAllocationAmount,
        goodsAmount,
      } = item;

      if (item.uid !== record?.uid || giftFlag) {
        return item;
      }

      switch (key) {
        case 'goodsNum': {
          // 修改数量

          /** 折后金额=折前金额*折扣 -优惠分摊 */
          const goodsAmount = calculateGoodsAmount(
            originalPrice,
            changedValue,
            discountRate,
            discountedAllocationAmount,
          );

          /** 折后单价 */
          const price = calculatePrice(
            originalPrice,
            changedValue,
            discountRate,
            discountedAllocationAmount,
          );

          return {
            ...item,
            goodsAmount,
            price,
            purchaseAmount: retainNumberTwoDecimal(
              Number(purchasePrice) * Number(goodsNum) || 0,
            ),
          };
        }
        case 'originalPrice': {
          // 修改折前单价

          /** 折后金额 */
          const goodsAmount = calculateGoodsAmount(
            changedValue,
            goodsNum,
            discountRate,
            discountedAllocationAmount,
          );

          /** 折后单价 */
          const price = calculatePrice(
            changedValue,
            goodsNum,
            discountRate,
            discountedAllocationAmount,
          );

          return {
            ...item,
            goodsAmount,
            price,
          };
        }
        case 'purchasePrice':
          // 采购金额=采购单价*数量（采购金额保留两位小数）
          return {
            ...item,
            purchaseAmount: retainNumberTwoDecimal(
              Number(purchasePrice) * Number(goodsNum) || 0,
            ),
          };
        case 'discountRate': {
          // 修改折扣

          /** 折后金额=原价*数量*折扣-优惠分摊 */
          const discountedPrice = calculateGoodsAmount(
            originalPrice,
            goodsNum,
            changedValue,
            discountedAllocationAmount,
          );

          /** 折后单价 */
          const price = calculatePrice(
            originalPrice,
            goodsNum,
            changedValue,
            discountedAllocationAmount,
          );

          return {
            ...item,
            price,
            goodsAmount: discountedPrice,
          };
        }
        case 'price': {
          // 修改折后单价

          /** 折后金额=折后单价*数量 */
          const discountedPrice =
            isNil(goodsNum) || isNil(changedValue)
              ? undefined
              : retainNumberFourDecimalV2(
                  Number(changedValue) * Number(goodsNum) || 0,
                );

          /** 折扣 */
          const discountRateReal = calculateDiscountRate(
            discountedPrice,
            discountedAllocationAmount,
            originalPrice,
            goodsNum,
          );

          return {
            ...item,
            goodsAmount: discountedPrice,
            discountRate: originalPrice ? discountRateReal : 1,
          };
        }
        case 'goodsAmount': {
          // 修改折后金额
          if (!isValidNumber(originalPrice) || Number(originalPrice) === 0) {
            /** ------折前单价为0或为空------ */

            // 折后单价=折后金额/数量
            const price = calculatePriceV2(goodsAmount, goodsNum);

            // 折前单价=折后金额/数量/折扣
            const originalPrice = calculateOriginalPrice(
              goodsAmount,
              goodsNum,
              discountRate,
            );

            return {
              ...item,
              price,
              originalPrice,
            };
          } else {
            /** ------折前单价是不为0的有效值------ */

            /** 折扣=(折后金额+优惠分摊)/折前金额 */
            const discountRate = calculateDiscountRate(
              changedValue,
              discountedAllocationAmount,
              originalPrice,
              goodsNum,
              false,
            );

            /** 折后单价 */
            const price = calculatePrice(
              originalPrice,
              goodsNum,
              discountRate,
              discountedAllocationAmount,
            );
            return {
              ...item,
              price,
              discountRate:
                !isNil(discountRate) && !isNaN(Number(discountRate))
                  ? retainNumberTwoDecimal(discountRate)
                  : discountRate,
            };
          }
        }
        default:
          return item;
      }
    },
    [
      calculateDiscountRate,
      calculateGoodsAmount,
      calculateOriginalPrice,
      calculatePrice,
      calculatePriceV2,
    ],
  );

  const onCalculate = useCallback(
    (
      record: SaleOrderDetailRequest | undefined,
      dataSource: SaleOrderDetailRequest[] | undefined,
      changed: SaleOrderDetailRequest | undefined,
    ) => {
      if (!record || !changed) {
        return dataSource;
      }

      const sumGoodsAmount =
        dataSource?.reduce((total: number, item: SaleOrderDetailRequest) => {
          return (total += item.goodsAmount ?? 0);
        }, 0) ?? 0;
      let newDataSource = dataSource || [];
      Object.keys(changed).forEach((key) => {
        newDataSource = newDataSource.map((item) => {
          return calculateNewItem({
            item,
            record,
            key,
            sumGoodsAmount,
            changedValue: (changed as any)[key] as number,
          });
        });
      });
      return newDataSource;
    },
    [calculateNewItem],
  );

  /** 批量修改后重新计算 */
  const onBatchModifyReCalculate = useCallback(
    (
      key: string,
      list: SaleOrderDetailRequest[],
      value?: number,
      // 不传递value的情况下按照key进行重算
      isNotValAutoCalc?: boolean,
    ) => {
      const sumGoodsAmount = list.reduce((total: number, item) => {
        const goodsAmount = Number(item?.goodsAmount) || 0;
        return (total += goodsAmount);
      }, 0);

      const dataSource = list.map((item) => {
        const unChange = item?.giftFlag && key !== 'goodsNum';
        return unChange
          ? item
          : {
              ...item,
              [key]: isNotValAutoCalc
                ? item[key as keyof SaleOrderDetailRequest]
                : value,
            };
      });
      const newDataSource = dataSource.map((item) => {
        return calculateNewItem({
          item,
          key,
          sumGoodsAmount,
          record: item,
          changedValue: (isNotValAutoCalc
            ? item[key as keyof SaleOrderDetailRequest]
            : value) as number,
        });
      });

      return newDataSource;
    },
    [calculateNewItem],
  );

  /**根据传入的key和value,skuId计算新的item */

  const onBatchMapReCalculate = useCallback(
    (
      key: string,
      list: SaleOrderDetailRequest[],
      valueMap: Map<string, number | undefined>,
    ) => {
      const sumGoodsAmount = list.reduce((total: number, item) => {
        const goodsAmount = Number(item?.goodsAmount) || 0;
        return (total += goodsAmount);
      }, 0);

      const dataSource = list.map((item) => {
        const hasValue = valueMap.has(item.skuId);
        const unChange = item?.giftFlag && key !== 'goodsNum';

        if (unChange || !hasValue) {
          return item;
        }

        const value = valueMap.get(item.skuId);

        return {
          ...item,
          [key]: value,
        };
      });

      const newDataSource = dataSource.map((item) => {
        const hasValue = valueMap.has(item.skuId);
        const unChange = item?.giftFlag && key !== 'goodsNum';

        if (unChange || !hasValue) {
          return item;
        }
        return calculateNewItem({
          item,
          key,
          sumGoodsAmount,
          record: item,
          changedValue: item[key as keyof SaleOrderDetailRequest] as number,
        });
      });

      return newDataSource;
    },
    [calculateNewItem],
  );

  return {
    onCalculate,
    onBatchModifyReCalculate,
    onBatchMapReCalculate,
  };
};
