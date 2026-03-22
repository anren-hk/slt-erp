import {
  MarketGoodsCard,
  PlatformRollout,
  type PlatformRolloutRef,
} from '@/components/biz';
import { useMarketGoodsActions } from '@/components/biz/addDistribution/useMarketGoodsActions';
import {
  CandidatePoolAddWay,
  MarketUserFavoriteTargetType,
  PlatformRolloutWayEnum,
} from '@slt/services';
import { useCollectedGoodsContext } from '../../content/ContentCollectedGoodsProvider';

import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import {
  Button,
  Checkbox,
  Condition,
  Empty,
  ExclamationCircleFilled,
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  Pagination,
  Space,
  Spin,
  type CheckboxChangeEvent,
} from '@slt/base-ui';
import { marketEmptyImgUrl } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useRef } from 'react';

const CollectedGoods = () => {
  const [inviteParams] = useIsExistInviteParams();
  const { goodsCandidatePoolCheckCooperation, addDistribution } =
    useMarketGoodsActions();
  const {
    goodsList,
    setGoodsList,
    goodsFormData,
    setGoodsFormData,
    collectedGoodsLoading,
    collectedGoodsPage,
    setCollectedGoodsPage,
    collectedGoodsPageSize,
    setCollectedGoodsPageSize,
  } = useCollectedGoodsContext();
  const { styles } = useStyles();
  const { unStarGoods } = useMarketGoodsActions();

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  /**
   * @description: 更新商品的 checked 状态
   */
  const handleCheckboxChange = (id: string, checked: boolean) => {
    const updatedGoodsList = goodsList?.list.map((item) =>
      item.marketGoodsSpuId === id ? { ...item, checked } : item,
    );
    setGoodsList({ ...goodsList, list: updatedGoodsList });
  };

  /**
   * @description: 处理全选/取消全选
   * @param {CheckboxChangeEvent} e
   * @return {*}
   */
  const handleSelectAll = (e: CheckboxChangeEvent) => {
    const updatedGoodsList = goodsList?.list.map((item) => ({
      ...item,
      checked: e.target.checked,
    }));
    setGoodsList({ ...goodsList, list: updatedGoodsList });
  };

  /**
   * @description: 批量取消收藏
   */
  const handleAllCancelCollectionGoods = () => {
    if (selectGoodsNumbers() === 0) {
      msgInfo('请勾选数据');
      return;
    }

    Modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleFilled />,
      content: `已选${selectGoodsNumbers()}个商品，是否全部取消收藏？`,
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
   * @description: 页码变化
   */
  const onPageChange = (page: number, pageSize: number) => {
    setCollectedGoodsPage(page);
    setCollectedGoodsPageSize(pageSize);
    // 更新当前页码
    setGoodsFormData({ ...goodsFormData, page, pageSize });
  };

  /**
   * @description: 批量取消收藏的页码逻辑
   * @return {*}
   */
  const pageNumberAfterBatchCancel = () => {
    let pageNumber = 1;
    if (selectGoodsNumbers() === goodsList.list.length) {
      pageNumber = collectedGoodsPage - 1;
    } else {
      pageNumber = collectedGoodsPage;
    }

    return pageNumber === 0 ? 1 : pageNumber;
  };

  /**
   * @description: 单个点击取消收藏的页码逻辑
   */
  const pageNumberAfterSingleCancel = () => {
    let pageNumber = 1;
    if (goodsList.list.length === 1) {
      pageNumber = collectedGoodsPage - 1;
    } else {
      pageNumber = collectedGoodsPage;
    }
    return pageNumber === 0 ? 1 : pageNumber;
  };

  /**
   * @description: 批量取消逻辑
   */
  const handleCancelOk = async () => {
    // 1 获取当前选中的商品的marketGoodsSpuId
    const marketGoodsSpuIds = goodsList?.list
      .filter((item) => item.checked === true)
      .map((item) => item.marketGoodsSpuId);
    // 2 构建取消请求参数体
    const params = {
      targetType: MarketUserFavoriteTargetType['市场商品'],
      targetIdList: marketGoodsSpuIds,
    };
    // 3 发送批量取消请求
    const response = await unStarGoods(params);
    if (response?.success && response.data) {
      msgSuccess(`已成功将${selectGoodsNumbers()}个商品取消收藏`);
      setGoodsFormData({
        ...goodsFormData,
        page: pageNumberAfterBatchCancel(),
        pageSize: collectedGoodsPageSize,
      });

      setCollectedGoodsPage(pageNumberAfterBatchCancel());
    }
  };

  /**
   * @description: 批量加分销逻辑
   */
  const handleAddDistribution = async () => {
    if (selectGoodsNumbers() === 0) {
      msgInfo('请勾选商品数据');
      return;
    }

    // 1 提取已经选择的商品id
    const marketGoodsSpuIds = goodsList?.list
      .filter((item) => item.checked === true)
      .map((item) => item.marketGoodsSpuId); // 提取符合条件项的 marketGoodsSpuId
    // 2 处理参数格式
    const params = {
      addWay: CandidatePoolAddWay['我的收藏商品'],
      marketGoodsSpuIds: marketGoodsSpuIds.join(','),
    };
    // 3 先check
    const response = await goodsCandidatePoolCheckCooperation(params);
    if (response.success && response.data) {
      const legalCount = response.data?.legalCount;
      if (legalCount === undefined) {
        return;
      }
      // 判断所有选择商品里面哪些是合供应商建立了合作关系
      // 1 如果都与供应商建立了合作关系
      if (marketGoodsSpuIds.length === legalCount) {
        Modal.confirm({
          title: '温馨提示',
          icon: <ExclamationCircleFilled />,
          content: `已选${selectGoodsNumbers()}个商品，是否全部加入我的分销商品`,
          onOk: async () => {
            try {
              // 等待异步操作完成
              const params = {
                ids:
                  response.data?.successList
                    ?.map((v) => v.marketGoodsSpuId)
                    ?.join(',') ?? '',
                ...inviteParams,
              };
              const distributionResponse = await addDistribution(params);
              if (distributionResponse.success) {
                msgSuccess(
                  `已成功加入${
                    (response.data?.successList ?? []).length
                  }个分销商品`,
                );
              }

              // 重新获取数据
              const data = { ...goodsFormData };
              setGoodsFormData(data);
              return true;
            } catch (error) {
              return false;
            }
          },
        });
        return;
      }

      // 2 部分建立了合作关系
      if (0 < legalCount && legalCount < marketGoodsSpuIds.length) {
        Modal.confirm({
          title: '温馨提示',
          icon: <ExclamationCircleFilled />,
          content: `已选${selectGoodsNumbers()}个商品，其中 ${
            selectGoodsNumbers() - legalCount
          }个商品尚未与供应商建立合作关系，无法加入分销商品，是否将剩余的${legalCount}个商品加入分销商品?`,
          onOk: async () => {
            try {
              // 等待异步操作完成
              const params = {
                ids:
                  response.data?.successList
                    ?.map((v) => v.marketGoodsSpuId)
                    ?.join(',') ?? '',
                ...inviteParams,
              };
              const distributionResponse = await addDistribution(params);
              if (distributionResponse.success) {
                msgSuccess(
                  `已成功选品${(response.data?.successList ?? []).length}个`,
                );

                const data = { ...goodsFormData };
                setGoodsFormData(data);
              }
              return true;
            } catch (error) {
              return false;
            }
          },
        });
        return;
      }

      // 3 都未建立合作关系
      if (legalCount === 0) {
        Modal.confirm({
          title: '温馨提示',
          icon: <ExclamationCircleFilled />,
          content: `已选 ${selectGoodsNumbers()} 个商品，均尚未与供应商建立合作关系，无法加入分销商品。`,
          footer: [
            <div
              key="确认"
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                width: '100%',
              }}
            >
              <Button
                key="submit"
                type="primary"
                onClick={() => {
                  Modal.destroyAll();
                }}
              >
                确认
              </Button>
            </div>,
          ],
        });
        return;
      }
    }
  };

  /**
   * @description: 计算选择的商品数量
   */
  const selectGoodsNumbers = () => {
    return goodsList?.list?.filter((v) => v.checked === true)?.length ?? 0;
  };

  /**
   * @description: 收藏的状态
   */
  const onStarStatus = (star: boolean) => {
    // 表示取消收藏
    if (!star) {
      const params = { ...goodsFormData, page: pageNumberAfterSingleCancel() };
      setGoodsFormData(params);
      setCollectedGoodsPage(pageNumberAfterSingleCancel());
    }
  };

  /**这是有关全选的复选框的逻辑 */
  const checkAll =
    goodsList?.list.length > 0 &&
    goodsList?.list.length === selectGoodsNumbers();
  const indeterminate =
    goodsList?.list.length > 0 &&
    selectGoodsNumbers() > 0 &&
    selectGoodsNumbers() < goodsList?.list.length;

  return (
    <>
      <Flex className={styles.collectedGoods_header}>
        <Checkbox
          className={styles.collectedGoods_checkbox}
          checked={checkAll}
          indeterminate={indeterminate}
          onChange={handleSelectAll}
        >
          全选({selectGoodsNumbers()}/{goodsList?.list.length})
        </Checkbox>
        <Space>
          <Button onClick={handleAddDistribution}>批量加分销</Button>
          <Button onClick={handleAllCancelCollectionGoods}>取消收藏</Button>
        </Space>
      </Flex>

      <Spin spinning={collectedGoodsLoading}>
        <Flex vertical align="space-between">
          <Flex wrap gap={12}>
            {goodsList?.list?.length === 0 ? (
              <div className={styles.collectedGoods_content}>
                <Empty image={marketEmptyImgUrl} />
              </div>
            ) : (
              goodsList?.list?.map((item) => (
                <MarketGoodsCard
                  onStarStatus={onStarStatus}
                  checkboxProps={{
                    checked: item.checked,
                    onChange: (e) =>
                      handleCheckboxChange(
                        item.marketGoodsSpuId,
                        e.target.checked,
                      ),
                  }}
                  key={item.marketGoodsSpuId}
                  data={item}
                  platformRolloutRef={platformRolloutRef}
                />
              ))
            )}
            <Condition visible={!!goodsList?.list?.length}>
              <PlatformRollout
                ref={platformRolloutRef}
                rolloutWay={PlatformRolloutWayEnum['选品市场商品卡片']}
                authCheck={false}
                maskArea="body"
              />
            </Condition>
          </Flex>
          {goodsList?.list?.length === 0 ? null : (
            <Flex justify="end" className="mt-sm">
              <Pagination
                showSizeChanger
                showQuickJumper
                total={goodsList?.total}
                showTotal={(total) => `共 ${total} 条`}
                current={collectedGoodsPage}
                pageSize={collectedGoodsPageSize}
                onChange={onPageChange} // 监听页码变化
              />
            </Flex>
          )}
        </Flex>
      </Spin>
    </>
  );
};

const useStyles = createStyles(({ token, css }) => {
  return {
    collectedGoods_header: css`
      padding: ${token.padding}px;
      border-radius: ${token.borderRadiusLG}px;
      background-color: ${token.colorWhite};
    `,
    collectedGoods_checkbox: css`
      display: inline-flex;
      align-items: center;
    `,
    collectedGoods_content: css`
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: ${token.paddingLG}px 0;
      border-radius: 8px;
      background-color: ${token.colorWhite};
    `,
  };
});

export default CollectedGoods;
