import { useState, useCallback } from 'react';
import type { AfterSaleOrderCreateUpdateDetailRequest } from '@slt/services';

/**
 * 商品映射缓存Hook
 * 用于管理售后类型切换时的商品信息恢复
 */
export const useCacheGoodsMap = () => {
  /**
   * 原始商品信息映射表 - 用于管理所有原始明细的备份信息
   * key: 原始明细ID, value: 原始商品信息
   */
  const [originalGoodsMap, setOriginalGoodsMap] = useState<
    Map<string, AfterSaleOrderCreateUpdateDetailRequest>
  >(new Map());

  /**
   * 保存原始商品信息到映射表
   */
  const saveOriginalGoods = useCallback(
    (id: string, goods: AfterSaleOrderCreateUpdateDetailRequest) => {
      if (!originalGoodsMap.has(id)) {
        const newMap = new Map(originalGoodsMap);
        newMap.set(id, { ...goods });
        setOriginalGoodsMap(newMap);
      }
    },
    [originalGoodsMap],
  );

  /**
   * 从映射表中获取原始商品信息
   */
  const getOriginalGoods = useCallback(
    (id: string): AfterSaleOrderCreateUpdateDetailRequest | undefined => {
      return originalGoodsMap.get(id);
    },
    [originalGoodsMap],
  );

  /**
   * 从映射表中删除原始商品信息
   */
  const removeOriginalGoods = useCallback(
    (id: string) => {
      if (originalGoodsMap.has(id)) {
        const newMap = new Map(originalGoodsMap);
        newMap.delete(id);
        setOriginalGoodsMap(newMap);
      }
    },
    [originalGoodsMap],
  );

  /**
   * 批量保存原始商品信息
   */
  const saveOriginalGoodsBatch = useCallback(
    (goodsList: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      const newMap = new Map(originalGoodsMap);
      let hasNew = false;

      goodsList.forEach((goods) => {
        if (goods.id && !newMap.has(goods.id)) {
          newMap.set(goods.id, { ...goods });
          hasNew = true;
        }
      });

      if (hasNew) {
        setOriginalGoodsMap(newMap);
      }
    },
    [originalGoodsMap],
  );

  /**
   * 清空所有原始商品信息
   */
  const clearOriginalGoods = useCallback(() => {
    setOriginalGoodsMap(new Map());
  }, []);

  /**
   * 检查是否存在原始商品信息
   */
  const hasOriginalGoods = useCallback(
    (id: string): boolean => {
      return originalGoodsMap.has(id);
    },
    [originalGoodsMap],
  );

  /**
   * 获取所有原始商品信息
   */
  const getAllOriginalGoods = useCallback((): Map<
    string,
    AfterSaleOrderCreateUpdateDetailRequest
  > => {
    return new Map(originalGoodsMap);
  }, [originalGoodsMap]);

  return {
    originalGoodsMap,
    saveOriginalGoods,
    getOriginalGoods,
    removeOriginalGoods,
    saveOriginalGoodsBatch,
    clearOriginalGoods,
    hasOriginalGoods,
    getAllOriginalGoods,
  };
};
