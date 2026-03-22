import { useState } from 'react';
import type {
  BmsDistributionMallSearchVO,
  BmsMarketUserFavoriteGoodsPageDTO,
  BmsMarketUserFavoriteGoodsPageParams,
  BmsMarketUserFavoriteSuppliersDTO,
  BmsMarketUserFavoriteSuppliersParams,
} from '@slt/services';

export const useCollectionState = () => {
  // 供应商查询条件
  const [suppliersFormData, setSuppliersFormData] =
    useState<BmsMarketUserFavoriteSuppliersParams>({
      page: 1,
      pageSize: 18,
    });
  // 供应商页码
  const [collectedSuppliersPage, setCollectedSuppliersPage] = useState(1);
  // 供应商页码数量
  const [collectedSuppliersPageSize, setCollectedSuppliersPageSize] =
    useState(18);
  // 供应商是否内容loading
  const [collectedSuppliersLoading, setCollectedSuppliersLoading] =
    useState<boolean>(false);
  // 供应商数据
  const [suppliersList, setSuppliersList] =
    useState<BmsMarketUserFavoriteSuppliersDTO>({
      list: [],
      page: 1,
      total: 0,
      pageSize: 50,
      totalPage: 0,
    });
  //选择供应商的数据
  const [selectedSuppliers, setSelectedSuppliers] = useState<
    BmsDistributionMallSearchVO[]
  >([]);

  // 商品查询条件
  const [goodsFormData, setGoodsFormData] =
    useState<BmsMarketUserFavoriteGoodsPageParams>({
      page: 1,
      pageSize: 50,
    });
  // 商品页码
  const [collectedGoodsPage, setCollectedGoodsPage] = useState(1);
  // 商品页码数量
  const [collectedGoodsPageSize, setCollectedGoodsPageSize] = useState(50);
  // 商品是否loading
  const [collectedGoodsLoading, setCollectedGoodsLoading] =
    useState<boolean>(false);
  // 商品数据
  const [goodsList, setGoodsList] = useState<BmsMarketUserFavoriteGoodsPageDTO>(
    {
      list: [],
      page: 1,
      total: 0,
      pageSize: 50,
      totalPage: 0,
    },
  );

  return {
    collectionSuppliers: {
      suppliersFormData,
      setSuppliersFormData,
      collectedSuppliersPage,
      setCollectedSuppliersPage,
      collectedSuppliersPageSize,
      setCollectedSuppliersPageSize,
      collectedSuppliersLoading,
      setCollectedSuppliersLoading,
      suppliersList,
      setSuppliersList,
      selectedSuppliers,
      setSelectedSuppliers,
    },

    collectionGoods: {
      goodsFormData,
      setGoodsFormData,
      collectedGoodsPage,
      setCollectedGoodsPage,
      collectedGoodsPageSize,
      setCollectedGoodsPageSize,
      collectedGoodsLoading,
      setCollectedGoodsLoading,
      goodsList,
      setGoodsList,
    },
  };
};
