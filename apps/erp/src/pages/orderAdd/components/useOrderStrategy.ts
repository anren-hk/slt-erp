import { Form } from '@slt/base-ui';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import type { SaleOrderDetailRequest } from '@slt/services';
import { CreateBusinessType, GoodsCombineType } from '@slt/utils';
import { useCallback, useEffect } from 'react';
import { basicGoodsListSkuPrice } from '@slt/services';
import type { SalesOrderAddFormProps } from '../type';
export const useOrderStrategy = (
  storeMerchantId?: string | null,
  onChange?: (value: SaleOrderDetailRequest[]) => void,
) => {
  const form = Form.useFormInstance<SalesOrderAddFormProps>();
  const supplierId = Form.useWatch('supplierId', form);
  /*业务类型*/
  const createBusinessType = Form.useWatch('createBusinessType', form);
  /***分销商 */
  const distributorId = Form.useWatch('distributorId', form);
  const allGoodsList = Form.useWatch('saleOrderDetailRequests', form);

  const {
    mutate: queryGoodsListSkuPrice,
    isMutating: newStrategyDiscountLoading,
  } = useMutation(basicGoodsListSkuPrice);

  useEffect(() => {
    if (
      distributorId?.value &&
      (createBusinessType === CreateBusinessType.供销 ||
        createBusinessType === CreateBusinessType.代销) &&
      allGoodsList?.filter(
        (e) => !e?.giftFlag && e?.type !== GoodsCombineType['组合'],
      )?.length
    ) {
      setNewStrategyDiscounts(allGoodsList, allGoodsList);
    }
  }, [distributorId]);

  const updatePrices = useCallback(
    (
      allSkuIdList: SaleOrderDetailRequest[],
      resData: SaleOrderDetailRequest[],
      purchasePriceRes: SaleOrderDetailRequest[],
    ): SaleOrderDetailRequest[] => {
      const resDataMap = new Map<string, SaleOrderDetailRequest>(
        resData.map((item) => [item?.uid, item]),
      );
      const purchasePriceResMap = purchasePriceRes
        ? new Map<string, SaleOrderDetailRequest>(
            purchasePriceRes.map((item) => [item.uid, item]),
          )
        : null;
      return allSkuIdList.map((sku) => {
        const resItem = resDataMap.get(sku?.uid);
        const purchaseItem = purchasePriceResMap?.get(sku?.uid);
        const newSku = {
          ...sku, // 记录是否受促销影响
          promotionFlag: resItem?.promotionFlag || purchaseItem?.promotionFlag,
        };

        if (resItem) {
          const discount = resItem.discount
            ? Number(resItem.discount || 1)
            : newSku.discountRate || 1;
          const purchaseDiscount = purchaseItem?.discount
            ? Number(purchaseItem?.discount || 1)
            : 1;
          const originalPrice = resItem.price
            ? Number(resItem.price || 0)
            : Number(newSku.originalPrice || 0);
          const goodsAmount = retainNumberTwoDecimal(
            originalPrice *
              Number(newSku.goodsNum || 0) *
              Number(discount || 1) -
              Number(newSku.discountedAllocationAmount || 0),
          );
          const purchasePrice = purchaseItem?.price
            ? purchaseItem?.price
            : Number(newSku.purchasePrice || 0);

          if (createBusinessType === CreateBusinessType.分销) {
            // 分销只设置采购价
            return {
              ...newSku,
              purchasePrice: purchasePrice * purchaseDiscount,
              purchaseAmount: retainNumberTwoDecimal(
                Number(purchasePrice || 0) *
                  purchaseDiscount *
                  Number(newSku.goodsNum || 0),
              ),
            };
          }
          if (createBusinessType === CreateBusinessType.供销) {
            return {
              ...newSku,
              originalPrice,
              goodsAmount,
              discountRate: discount,
              price: retainNumberTwoDecimal(
                Number(goodsAmount || 0) / Number(newSku.goodsNum || 0),
              ),
            };
          }
          if (createBusinessType === CreateBusinessType.代销) {
            return {
              ...newSku,
              originalPrice,
              goodsAmount,
              discountRate: discount,
              price: retainNumberTwoDecimal(
                Number(goodsAmount || 0) / Number(newSku.goodsNum || 0),
              ),
              purchasePrice: purchasePrice * purchaseDiscount,
              purchaseAmount: retainNumberTwoDecimal(
                Number(purchasePrice || 0) *
                  purchaseDiscount *
                  Number(newSku.goodsNum || 0),
              ),
            };
          }
        }

        return newSku;
      });
    },
    [createBusinessType],
  );

  const setNewStrategyDiscounts = useCallback(
    async (
      modifiedSkuIdList: Array<any>,
      allSkuIdList: SaleOrderDetailRequest[],
      action: 'delete' | 'change' = 'change',
    ) => {
      const allList = allSkuIdList.filter(
        (e) => !e?.giftFlag && e?.type !== GoodsCombineType['组合'],
      );
      const modifyList = modifiedSkuIdList
        .filter((e) => !e.giftFlag && e.type !== GoodsCombineType['组合'])
        .map((el: any) => el.skuId);
      if (
        allList.length === 0 ||
        modifyList.length === 0 ||
        createBusinessType === CreateBusinessType.普通 || // 普通订单不查价格了
        (createBusinessType === CreateBusinessType.分销 && !storeMerchantId) ||
        ((createBusinessType === CreateBusinessType.供销 ||
          createBusinessType === CreateBusinessType.代销) &&
          !distributorId?.value)
      ) {
        return;
      }

      const baseParams = {
        calculatePriceType: 2,
        skuInfos: allList?.map((el: SaleOrderDetailRequest) => {
          return {
            id: el.skuId,
            skuCount: el.goodsNum || 0,
            uid: el.uid || '',
          };
        }),
        modifiedSkuIdList: modifyList,
      };
      const salesParams = {
        ...baseParams,
        distributorBaseInfoId:
          createBusinessType === CreateBusinessType.代销 ||
          createBusinessType === CreateBusinessType.供销
            ? distributorId?.value
            : storeMerchantId || undefined,
        supplierBaseInfoId:
          createBusinessType === CreateBusinessType.代销
            ? supplierId?.value
            : undefined,
      };
      // 获取销售价&采购价
      const res = await queryGoodsListSkuPrice(salesParams as any);
      if (res.success) {
        let data = allSkuIdList;
        if (action === 'delete') {
          const uid = modifiedSkuIdList.map((el) => el.uid);
          data = updatePrices(
            data.filter((el) => !uid.includes(el.uid)),
            (res?.data?.salePriceList || []) as any,
            (res?.data?.purchasePriceList || []) as any,
          );
        } else {
          data = updatePrices(
            allSkuIdList,
            (res?.data?.salePriceList || []) as any,
            (res?.data?.purchasePriceList || []) as any,
          );
        }

        onChange?.(data);
      }
    },
    [
      createBusinessType,
      storeMerchantId,
      distributorId?.value,
      queryGoodsListSkuPrice,
      supplierId?.value,
      onChange,
      updatePrices,
    ],
  );

  return {
    setNewStrategyDiscounts,
    newStrategyDiscountLoading,
  };
};
