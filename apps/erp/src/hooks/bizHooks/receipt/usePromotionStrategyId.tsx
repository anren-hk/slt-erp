import { useCallback } from 'react';
import { isNil } from 'lodash-es';
import { formatDateAndTime } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { basicGoodsListSkuPrice, type SkuInfosDTO } from '@slt/services';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { Dayjs } from 'dayjs';

/**根据客户和当前商品的规格id和数量，获取对应促销规则id；
 * 子商品、赠品不参与匹配
 */
export const usePromotionStrategyId = () => {
  const { mutate: queryGoodsListSkuPrice } = useMutation(
    basicGoodsListSkuPrice,
  );

  const queryPromotionStrategyId = useCallback(
    async (obj: {
      /**1:出库单、2:订单 */
      calculatePriceType: number;
      /**开单日期 */
      promotionDate?: Dayjs;
      /**客户id */
      distributorId?: string;
      goodsList: SaleBillDetailDTO[]; //所有已选商品list
    }) => {
      const { calculatePriceType, distributorId, promotionDate, goodsList } =
        obj;

      //子商品、赠品、原单商品不参与价格策略
      const skuInfos = goodsList
        ?.map((item) => {
          return !item.isChild && !item.isGift && !item.returnBillNo
            ? {
                uid: item.uid,
                id: item.skuId,
                skuCount: Number(item.saleQty || 0),
              }
            : null;
        })
        ?.filter(Boolean) as SkuInfosDTO[];

      const modifiedSkuIdList = goodsList
        ?.map((item) =>
          !item.isChild && !item.isGift && !item.returnBillNo
            ? item?.skuId
            : null,
        )
        .filter(Boolean) as string[];

      let newGoosList = goodsList;

      if (distributorId && skuInfos?.length && modifiedSkuIdList?.length) {
        const params = {
          calculatePriceType,
          distributorBaseInfoId: distributorId,
          promotionDate: promotionDate
            ? formatDateAndTime(promotionDate)
            : undefined,
          skuInfos,
          modifiedSkuIdList,
        };
        const res = await queryGoodsListSkuPrice(params);
        if (res.success && res.data) {
          newGoosList = goodsList?.map((item) => {
            const { price: purchasePrice, promotionStrategyId } =
              res.data?.salePriceList?.find(
                (item2) => item.uid === item2.uid,
              ) || {};
            return {
              ...item,
              promotionStrategyId:
                !isNil(purchasePrice) && promotionStrategyId
                  ? promotionStrategyId
                  : undefined,
            };
          });
        }
      }

      return newGoosList;
    },
    [queryGoodsListSkuPrice],
  );

  return { queryPromotionStrategyId };
};
