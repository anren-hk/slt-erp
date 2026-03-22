import { useMutation } from '@slt/net-query';
import {
  stockInventoryInfoQuerySkuInventoryV2,
  type PurchaseBillGoodsDTO,
} from '@slt/services';
import { useCallback } from 'react';

/**获取采购类单据的实际库存 */
export const useCalculationStock = () => {
  const { mutate: querySkuInventoryV2 } = useMutation(
    stockInventoryInfoQuerySkuInventoryV2,
  );

  /**请求实际库存接口 */
  const handleQueryActualStock = useCallback(
    async (
      data: PurchaseBillGoodsDTO[],
      id: 'id' | 'skuId' = 'id',
      warehouseId?: string,
    ) => {
      if (data.length) {
        const skuIdList = data
          .map((item) => item[id])
          .filter((skuId) => skuId !== undefined);
        const res = await querySkuInventoryV2({
          warehouseId,
          skuIdList,
        });
        if (res.success && res.data) {
          return res.data || [];
        }
      } else {
        return [];
      }
    },
    [querySkuInventoryV2],
  );

  /**更新实际库存逻辑 */
  const handleUpdateActualStock = useCallback(
    async (
      data: PurchaseBillGoodsDTO[],
      id: 'id' | 'skuId' = 'id',
      warehouseId?: string,
    ) => {
      const actualStockList = await handleQueryActualStock(
        data,
        id,
        warehouseId,
      );
      const newDataSource = data.map((item) => {
        /**仓库实际库存 */
        const actualStockInfo = actualStockList?.find(
          (v) => v.skuId === item.skuId,
        );
        if (actualStockInfo) {
          return {
            ...item,
            stock: actualStockInfo?.stock || 0,
          };
        } else {
          return {
            ...item,
            stock: 0,
          };
        }
      });

      return newDataSource;
    },
    [handleQueryActualStock],
  );

  return {
    handleUpdateActualStock,
    handleQueryActualStock,
  };
};
