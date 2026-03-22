import {
  retainNumberTwoDecimal,
  retainNumberFourDecimal,
} from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import type {
  SaleOrderDetailRequest,
  AfterSaleOrderCreateUpdateDetailRequest,
} from '@slt/services';
import type { OrderBillBusinessType } from '@slt/utils';
import {
  CreateBusinessType,
  ReverseOrderBillBusinessMapping,
} from '@slt/utils';
import { useCallback } from 'react';
import { basicGoodsListSkuPrice } from '@slt/services';

/*****
 * 1、如果是原单商品或者原单换得子品不得参与这个策略获取
 * 2、如果选择订单后有店铺需要马上去获取一次这个店铺得客户id
 * 3、根据订单类型去执行相应的价格策略获取
 * 4、根据接口返回的价格去执行更新明细的销售价、售后单价、采购价
 * */
export const useOrderStrategy = ({
  storeMerchantId,
  onChange,
  businessType,
  distributorId,
  allGoodsList,
  supplierId,
}: {
  storeMerchantId?: string;
  onChange?: (dataSource: AfterSaleOrderCreateUpdateDetailRequest[]) => void;
  businessType?: OrderBillBusinessType;
  distributorId?: string;
  supplierId?: string;
  allGoodsList: AfterSaleOrderCreateUpdateDetailRequest[];
}) => {
  /*业务类型*/
  const createBusinessType = ReverseOrderBillBusinessMapping[businessType || 1];

  //格式化价格
  const formatPrice = (value?: number | string) => {
    if (isNaN(Number(value))) {
      return 0;
    }

    return Number(value);
  };

  const {
    mutate: queryGoodsListSkuPrice,
    isMutating: newStrategyDiscountLoading,
  } = useMutation(basicGoodsListSkuPrice);

  const updatePrices = useCallback(
    (
      allSkuIdList: AfterSaleOrderCreateUpdateDetailRequest[],
      resData: SaleOrderDetailRequest[],
      purchasePriceRes: SaleOrderDetailRequest[],
    ): AfterSaleOrderCreateUpdateDetailRequest[] => {
      const resDataMap = new Map<string, SaleOrderDetailRequest>(
        resData.map((item) => [item?.uid, item]),
      );
      const purchasePriceResMap = purchasePriceRes
        ? new Map<string, SaleOrderDetailRequest>(
            purchasePriceRes.map((item) => [item.uid, item]),
          )
        : null;
      return allSkuIdList.map((sku) => {
        const resItem = sku?.uid ? resDataMap.get(sku?.uid) : undefined;
        const purchaseItem = sku?.uid
          ? purchasePriceResMap?.get(sku?.uid)
          : undefined;
        const newSku = {
          ...sku, // 记录是否受促销影响
          promotionFlag: resItem?.promotionFlag || purchaseItem?.promotionFlag,
        };
        if (resItem) {
          const discount = resItem.discount ? Number(resItem.discount || 1) : 1;
          const purchaseDiscount = purchaseItem?.discount
            ? Number(purchaseItem?.discount || 1) * discount
            : 1;

          //销售价
          const salePrice = resItem?.price
            ? formatPrice(resItem?.price) * discount
            : Number(newSku.standardPrice || 0);
          //采购价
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
                  Number(newSku.applyNum || 0),
              ),
            };
          }
          if (createBusinessType === CreateBusinessType.供销) {
            return {
              ...newSku,
              //销售单价
              salePrice: retainNumberFourDecimal(salePrice ?? 0),
              //售后单价
              price: retainNumberFourDecimal(salePrice ?? 0),
              //销售金额
              totalAmount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              //售后金额
              amount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              refundAmount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              //采购单价
              purchasePrice: retainNumberTwoDecimal(
                Number(purchasePrice || 0) * purchaseDiscount,
              ),
              purchaseAmount: retainNumberTwoDecimal(
                Number(purchasePrice || 0) *
                  purchaseDiscount *
                  Number(newSku.applyNum || 0),
              ),
            };
          }
          if (createBusinessType === CreateBusinessType.代销) {
            return {
              ...newSku,
              //销售单价
              salePrice: retainNumberFourDecimal(salePrice ?? 0),
              //售后单价
              price: retainNumberFourDecimal(salePrice ?? 0),
              //销售金额
              totalAmount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              //售后金额
              amount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              refundAmount: retainNumberTwoDecimal(
                formatPrice(salePrice * (newSku?.applyNum || 1)) ?? 0,
              ),
              //采购单价
              purchasePrice: retainNumberTwoDecimal(
                Number(purchasePrice || 0) * purchaseDiscount,
              ),
              purchaseAmount: retainNumberTwoDecimal(
                Number(purchasePrice || 0) *
                  purchaseDiscount *
                  Number(newSku.applyNum || 0),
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
      allSkuIdList: AfterSaleOrderCreateUpdateDetailRequest[],
      action: 'delete' | 'change' = 'change',
    ) => {
      const allList = allSkuIdList.filter((e) => !e?.giftFlag);
      const modifyList = modifiedSkuIdList
        .filter((e) => !e.giftFlag)
        .map((el: any) => el.skuId);
      if (
        allList.length === 0 ||
        modifyList.length === 0 ||
        createBusinessType === CreateBusinessType.普通 ||
        (createBusinessType === CreateBusinessType.分销 && !storeMerchantId) ||
        ((createBusinessType === CreateBusinessType.供销 ||
          createBusinessType === CreateBusinessType.代销) &&
          !distributorId)
      ) {
        return;
      }

      const baseParams = {
        calculatePriceType: 2,
        skuInfos: allList?.map(
          (el: AfterSaleOrderCreateUpdateDetailRequest) => {
            return {
              id: el.skuId,
              skuCount: el.applyNum,
              uid: el.uid || '',
            };
          },
        ),
        modifiedSkuIdList: modifyList,
      };
      const salesParams = {
        ...baseParams,
        distributorBaseInfoId:
          createBusinessType === CreateBusinessType.代销 ||
          createBusinessType === CreateBusinessType.供销
            ? distributorId
            : storeMerchantId || undefined,
        supplierBaseInfoId:
          createBusinessType === CreateBusinessType.代销
            ? supplierId
            : undefined,
      };
      // 获取销售价&采购价
      const res = await queryGoodsListSkuPrice(salesParams);
      if (res.success) {
        let data = allSkuIdList;
        if (action === 'delete') {
          const uid = modifiedSkuIdList.map((el) => el.uid);
          data = updatePrices(
            data.filter((el) => !uid.includes(el.uid)),
            res?.data?.salePriceList || [],
            res?.data?.purchasePriceList || [],
          );
        } else {
          data = updatePrices(
            allSkuIdList,
            res?.data?.salePriceList || [],
            res?.data?.purchasePriceList || [],
          );
        }

        return data;
      }
    },
    [
      createBusinessType,
      storeMerchantId,
      distributorId,
      queryGoodsListSkuPrice,
      supplierId,
      updatePrices,
    ],
  );

  return {
    setNewStrategyDiscounts,
    newStrategyDiscountLoading,
  };
};
