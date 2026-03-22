import { MarketSupplierCard } from '@/components/biz';
import { useMarketGoodsActions } from '@/components/biz/addDistribution/useMarketGoodsActions';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Button,
  Checkbox,
  Empty,
  ExclamationCircleFilled,
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Pagination,
  Space,
  Spin,
  Typography,
  type CheckboxChangeEvent,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicSupplierMerchantApplyCooperation,
  bmsMarketGoodsCandidatePoolList,
  FavoriteStatus,
  MarketUserFavoriteTargetType,
  type BmsDistributionMallSearchVO,
  type BmsMarketGoodsCandidatePoolListDTO,
  type BmsMarketGoodsCandidatePoolListParams,
} from '@slt/services';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useState, type FC } from 'react';
import { useCollectedSuppliersContext } from '../../content/ContentSuppliersProvider';
import { isNil } from 'lodash-es';
import { marketEmptyImgUrl } from '@slt/utils';

interface CollectedSuppliersProps {
  //
}

const CollectedSuppliers: FC<CollectedSuppliersProps> = () => {
  const {
    suppliersList,
    setSuppliersList,
    suppliersFormData,
    setSuppliersFormData,
    collectedSuppliersLoading,
    collectedSuppliersPage,
    setCollectedSuppliersPage,
    collectedSuppliersPageSize,
    setCollectedSuppliersPageSize,
    setSelectedSuppliers,
    selectedSuppliers,
  } = useCollectedSuppliersContext();
  const { starGoods, unStarGoods } = useMarketGoodsActions();
  const { mutate: mutateApplyCooperation } = useMutation(
    basicSupplierMerchantApplyCooperation,
  );
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});

  const requestParams = useMemo((): BmsMarketGoodsCandidatePoolListParams => {
    return {
      ...queryFormParams,
    };
  }, [queryFormParams]);

  const {
    data: candidatePoolList,
    isLoading: candidatePoolListLoading,
    reload: reloadCandidatePoolList,
  } = useQuery<Array<BmsMarketGoodsCandidatePoolListDTO>>(
    bmsMarketGoodsCandidatePoolList(requestParams),
  );

  const { styles } = useStyles();
  const userInfo = useUserInfo();

  const modifyItemFromList = useCallback(
    (params: { distributionMallId: string; field: string; value: any }) => {
      // 使用深拷贝来确保不会直接修改原始对象
      const newList = suppliersList.list.map((item) => {
        if (item.distributionMallId === params.distributionMallId) {
          // 创建新的对象并修改
          return {
            ...item,
            [params.field]: params.value,
          };
        }
        return item; // 不修改其他项
      });

      setSuppliersList({ ...suppliersList, list: newList });
    },
    [suppliersList],
  );

  /**
   * @description: 供应商收藏
   * @param {BmsDistributionMallSearchVO} record
   * @return {*}
   */
  const handleStar = async (record: BmsDistributionMallSearchVO) => {
    const star = record.favorite === FavoriteStatus.UnFavorite;
    if (star) {
      // 收藏
      const response = await starGoods({
        targetType: MarketUserFavoriteTargetType['供应商分销商城'], // 供应商,
        targetId: record.distributionMallId ?? '',
      });
      if (response.success) {
        msgSuccess(
          <span>
            操作成功，可以在
            <Typography.Link
              href={routerMap.myCollection.route}
              target="_blank"
            >
              【我的收藏-我收藏的商品】
            </Typography.Link>
            中查看
          </span>,
        );
        // 从goodsList中找到该商品并修改star状态
        modifyItemFromList({
          distributionMallId: record.distributionMallId ?? '',
          field: 'favorite',
          value: 1,
        });
      }
    } else {
      // 取消收藏
      const response = await unStarGoods({
        targetType: MarketUserFavoriteTargetType['供应商分销商城'], // 供应商,
        targetIdList: [record.distributionMallId ?? ''],
      });
      if (response.success) {
        msgSuccess('已成功从我的收藏中移除');

        // 这里直接重新获取数据
        const params = {
          ...suppliersFormData,
          page: pageNumberAfterSingleCancel(),
        };
        setSuppliersFormData(params);
        setCollectedSuppliersPage(pageNumberAfterSingleCancel());
      }
    }
  };

  /**
   * @description:  处理全选/取消全选
   * @param {CheckboxChangeEvent} e
   * @return {*}
   */
  const handleSelectAll = (e: CheckboxChangeEvent) => {
    if (e.target.checked) {
      // 全选
      const all = suppliersList.list.map((item) => item);
      setSelectedSuppliers(all);
    } else {
      // 取消全选
      setSelectedSuppliers([]);
    }
  };

  /**
   * @description: 供应商批量取消逻辑
   * @param {*} if
   * @return {*}
   */
  const handleAllCancelCollectionSuppliers = async () => {
    if (selectedSuppliers.length == 0) {
      msgInfo('请勾选数据');
      return;
    }

    Modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleFilled />,
      content: `已选${selectedSuppliers.length}个供应商，是否全部取消收藏？`,
      onOk: async () => {
        try {
          // 等待异步操作完成
          await handleCancelOk(); // 执行异步操作并等待完成
          return true; // 操作成功，返回 true
        } catch (error) {
          // 如果 handleCancelOk 执行出错，则会进入 catch
          return false; // 异常时返回 false
        }
      },
    });
  };

  /**
   * @description: 处理页码变化
   * @param {number} page
   * @return {*}
   */
  const onChange = (page: number, collectedSuppliersPageSize: number) => {
    setCollectedSuppliersPage(page);
    setCollectedSuppliersPageSize(collectedSuppliersPageSize);
    // 更新当前页码
    setSuppliersFormData({
      ...suppliersFormData,
      page,
      pageSize: collectedSuppliersPageSize,
    });
  };

  /**
   * @description: 批量取消收藏的页码逻辑
   * @return {*}
   */
  const pageNumberAfterBatchCancel = () => {
    let pageNumber = 1;
    if (selectedSuppliers.length === suppliersList.list.length) {
      pageNumber = collectedSuppliersPage - 1;
    } else {
      pageNumber = collectedSuppliersPage;
    }

    return pageNumber === 0 ? 1 : pageNumber;
  };

  /**
   * @description: 单个点击取消收藏的页码逻辑
   * @return {*}
   */
  const pageNumberAfterSingleCancel = () => {
    let pageNumber = 1;
    if (suppliersList.list.length === 1) {
      pageNumber = collectedSuppliersPage - 1;
    } else {
      pageNumber = collectedSuppliersPage;
    }
    return pageNumber === 0 ? 1 : pageNumber;
  };

  /**
   * @description: 批量取消逻辑
   * @param {*} distributionMallId
   * @return {*}
   */
  const handleCancelOk = async () => {
    // 1 获取当前选中的商品的distributionMallId
    const ids: string[] = [];
    selectedSuppliers.forEach((item) => {
      if (!isNil(item.distributionMallId)) {
        ids.push(item.distributionMallId);
      }
    });

    // 2 构建取消请求参数体
    const params = {
      targetType: MarketUserFavoriteTargetType['供应商分销商城'],
      targetIdList: ids,
    };
    // 3 发送批量取消请求
    const response = await unStarGoods(params);
    if (response?.message) {
      msgSuccess('已成功从我的收藏中移除');
      setSuppliersFormData({
        ...suppliersFormData,
        page: pageNumberAfterBatchCancel(),
        pageSize: collectedSuppliersPageSize,
      });

      setCollectedSuppliersPage(pageNumberAfterBatchCancel());
    }
  };

  const allChecked = useMemo(() => {
    if (!selectedSuppliers.length || !suppliersList.list.length) {
      return false;
    }

    return selectedSuppliers.length === suppliersList.list.length;
  }, [suppliersList.list.length, selectedSuppliers.length]);

  const indeterminate = useMemo(() => {
    if (!suppliersList.list.length) {
      return false;
    }

    return (
      selectedSuppliers.length > 0 &&
      selectedSuppliers.length < suppliersList.list.length
    );
  }, [suppliersList.list.length, selectedSuppliers.length]);

  /**
   * @description: 处理选择供应商的回调
   * @param {BmsDistributionMallSearchVO} suppliersToAdd
   * @param {boolean} isSelected
   * @return {*}
   */
  const handleSelect = (
    suppliersToAdd: BmsDistributionMallSearchVO[],
    isSelected: boolean,
  ) => {
    if (isSelected) {
      // 将选中的供应商添加到 selectedSuppliers 数组
      setSelectedSuppliers((prev) => [...prev, ...suppliersToAdd]);
    } else {
      // 取消选择时从 selectedSuppliers 数组移除
      setSelectedSuppliers((prev) =>
        prev.filter(
          (supplier) =>
            !suppliersToAdd.some(
              (s) => s.distributionMallId === supplier.distributionMallId,
            ),
        ),
      );
    }
  };

  /**
   * @description: 申请合作逻辑
   * @param {*} useCallback
   * @return {*}
   */
  const onConfirmCooperation = useCallback(
    async (record: BmsDistributionMallSearchVO, params: CommonRecord) => {
      const { data } = await mutateApplyCooperation({
        supplierTenantId: record.tenantId,
        distributorTenantContact: String(params.contact),
        distributorTenantMobile: String(params.mobile),
        distributorTenantApplyInfo: String(params.applyInfo),
      });

      if (data) {
        reloadCandidatePoolList();
        //重新获取数据
        setSuppliersFormData({ ...suppliersFormData });
      }

      return data ?? false;
    },
    [mutateApplyCooperation, reloadCandidatePoolList],
  );

  return (
    <>
      <Flex className={styles.collectedSuppliers_header}>
        <Checkbox
          className={styles.collectedSuppliers_checkbox}
          checked={allChecked}
          indeterminate={indeterminate}
          onChange={handleSelectAll}
        >
          全选({selectedSuppliers.length}/{suppliersList.list.length})
        </Checkbox>
        <Space>
          <Button onClick={handleAllCancelCollectionSuppliers}>取消收藏</Button>
        </Space>
      </Flex>

      <Spin spinning={collectedSuppliersLoading}>
        <Flex align="flex-start" gap={10} wrap="wrap">
          {suppliersList.list.length === 0 ? (
            <div className={styles.collectedSuppliers_content}>
              <Empty image={marketEmptyImgUrl} />
            </div>
          ) : (
            suppliersList?.list.map((item, i) => (
              <div key={i} style={{ width: '420px', height: '500px' }}>
                <MarketSupplierCard
                  key={item.distributionMallId} // 确保有一个唯一的 key
                  record={item}
                  onStar={handleStar}
                  onSelect={handleSelect}
                  selectedSuppliers={selectedSuppliers}
                  onConfirmCooperation={onConfirmCooperation}
                  isSelf={
                    item.tenantId === String(userInfo?.tenantId) ? true : false
                  }
                />
              </div>
            ))
          )}
        </Flex>
        {suppliersList.list.length === 0 ? null : (
          <Flex justify="end" className="mt-sm">
            <Pagination
              showSizeChanger
              showQuickJumper
              total={suppliersList?.total}
              showTotal={(total) => `共 ${total} 条`}
              current={collectedSuppliersPage}
              pageSize={collectedSuppliersPageSize}
              onChange={onChange} // 监听页码变化
              defaultPageSize={18}
              pageSizeOptions={[18, 36, 48, 72, 90]}
            />
          </Flex>
        )}
      </Spin>
    </>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  collectedSuppliers_header: css`
    background-color: ${token.colorWhite};
    padding: 16px;
    border-radius: ${token.borderRadiusLG}px;
  `,
  collectedSuppliers_checkbox: css`
    display: inline-flex;
    align-items: center;
  `,
  collectedSuppliers_content: css`
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 8px;
    padding: ${token.paddingLG}px 0;
    background-color: ${token.colorWhite};
  `,
}));

export default CollectedSuppliers;
