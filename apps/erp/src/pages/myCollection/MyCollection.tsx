import { MarketWrapper } from '@/components/biz';
import { Tabs } from '@slt/base-ui';
import type {
  BmsMarketUserFavoriteGoodsPageParams,
  BmsMarketUserFavoriteSuppliersParams,
} from '@slt/services';

import CollectedGoods from './components/collectedGoods/CollectedGoods';
import { CollectedGoodsSearchForm } from './components/collectedGoods/CollectedGoodsSearchForm';
import CollectedSuppliers from './components/collectedSuppliers/CollectedSuppliers';
import { CollectedSuppliersSearchForm } from './components/collectedSuppliers/CollectedSuppliersSearchForm';

import { useMarketGoodsActions } from '@/components/biz/addDistribution/useMarketGoodsActions';
import { CollectedGoodsProvider } from './content/ContentCollectedGoodsProvider';

import { useTitle } from 'ahooks';
import { useEffect, useState } from 'react';
import { ContentSuppliersProvider } from './content/ContentSuppliersProvider';
import { useCollectionState } from './useCollectionState';

type ActiveKey = 'goods' | 'suppliers';

const MyCollection = () => {
  const {
    searchMarketUserFavoriteGoodsPage,
    searchMarketUserFavoriteSuppliers,
  } = useMarketGoodsActions();

  const [activeKey, setActiveKey] = useState<ActiveKey>('goods');

  useTitle('我的收藏 - 书链通选品市场');
  const { collectionGoods, collectionSuppliers } = useCollectionState(); // 使用自定义钩子

  useEffect(() => {
    if (activeKey === 'goods') {
      handleSearchMarketUserFavoriteGoodsPage();
    } else {
      handleSearchMarketUserFavoriteSuppliers();
    }
  }, [
    collectionGoods.goodsFormData,
    collectionSuppliers.suppliersFormData,
    activeKey,
  ]);

  /**
   * @description: 我的收藏商品，接口数据统一封装
   * @return {*}
   */
  const handleSearchMarketUserFavoriteGoodsPage = async () => {
    collectionGoods.setCollectedGoodsLoading(true);
    // 1 获取返回数据
    const response = await searchMarketUserFavoriteGoodsPage(
      collectionGoods.goodsFormData,
    );
    // 2 处理数据
    if (response?.success && response?.data) {
      collectionGoods.setGoodsList(response.data);
    }

    collectionGoods.setCollectedGoodsLoading(false);
  };

  /**
   * @description: 我的收藏供应商，接口统一封装
   * @return {*}
   */
  const handleSearchMarketUserFavoriteSuppliers = async () => {
    collectionSuppliers.setCollectedSuppliersLoading(true);
    //  发送请求，获取数据
    const response = await searchMarketUserFavoriteSuppliers(
      collectionSuppliers.suppliersFormData,
    );
    //  数据保存起来，用于渲染商品卡片信息
    if (response?.data) {
      collectionSuppliers.setSuppliersList(response?.data);
      collectionSuppliers.setSelectedSuppliers([]);
    }

    collectionSuppliers.setCollectedSuppliersLoading(false);
  };

  /**
   * @description: 获取商品表单填写数据
   * @param {BmsMarketUserFavoriteGoodsPageParams} form
   * @return {*}
   */
  const getGoodsFormData = (form: BmsMarketUserFavoriteGoodsPageParams) => {
    collectionGoods.setGoodsFormData(form);
  };

  /**
   * @description: 获取供应商表单填写数据
   * @param {BmsMarketUserFavoriteSuppliersParams} form
   * @return {*}
   */
  const getSupplyFormData = (form: BmsMarketUserFavoriteSuppliersParams) => {
    collectionSuppliers.setSuppliersFormData(form);
  };

  return (
    <MarketWrapper showBgImg={false}>
      <Tabs
        className="w-full rounded-lg bg-white px-base"
        tabBarStyle={{ paddingLeft: 24 }}
        activeKey={activeKey}
        onChange={(key) => setActiveKey(key as ActiveKey)}
        items={[
          {
            key: 'goods',
            label: '我收藏的商品',
            children: (
              <CollectedGoodsProvider value={collectionGoods}>
                <CollectedGoodsSearchForm getFormData={getGoodsFormData} />
              </CollectedGoodsProvider>
            ),
          },
          {
            key: 'suppliers',
            label: '我收藏的供应商',
            children: (
              <ContentSuppliersProvider value={collectionSuppliers}>
                <CollectedSuppliersSearchForm getFormData={getSupplyFormData} />
              </ContentSuppliersProvider>
            ),
          },
        ]}
      />
      {activeKey === 'goods' ? (
        <CollectedGoodsProvider value={collectionGoods}>
          <CollectedGoods />
        </CollectedGoodsProvider>
      ) : (
        <ContentSuppliersProvider value={collectionSuppliers}>
          <CollectedSuppliers />
        </ContentSuppliersProvider>
      )}
    </MarketWrapper>
  );
};

export default MyCollection;
