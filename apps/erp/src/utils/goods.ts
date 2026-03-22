import { ColumnWidth, modalWidthBySizeType, msgSuccess } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { BatchOperationResultVO } from '@slt/services';
import type { ReactNode } from 'react';

type GoodsBatchOperationResultOptions = {
  res: NetQueryDataType<BatchOperationResultVO>;
  msgText?: string;
  tableId: string;
  /** 是否需要展示商品规格相关列 */
  needSkuColumns?: boolean;
  /** 自定义头部内容 */
  customizeHeaderContent?: ReactNode;
  /** 是否是组合品 */
  isCombination?: boolean;
  reload?: () => void;
  continueCallback?: () => Promise<void>;
};

/**
 * 商品相关批量操作结果反馈
 * @param res 批量操作结果
 * @param reload 刷新方法
 * @param msgText 成功提示信息
 */
export const goodsBatchOperationResult = ({
  res,
  reload,
  msgText = '修改成功',
  continueCallback,
  tableId,
  customizeHeaderContent,
  needSkuColumns = false,
  isCombination = false,
}: GoodsBatchOperationResultOptions) => {
  const { data } = res;
  if (!data) {
    msgSuccess(msgText);
    reload?.();
    return;
  }

  if (data?.failList && data?.failList?.length > 0) {
    batchOperationConfirm({
      response: res,
      tableId,
      copyKey: 'goodsNo',
      continueName: '继续修改',
      customizeHeaderContent,
      showPartitionTitle: false,
      tablePartitionClassName: 'pt-0',
      modalProps: {
        width: needSkuColumns ? modalWidthBySizeType.l : modalWidthBySizeType.s,
      },
      continueCallback,
      reload,
      getTableColumns: () => [
        {
          title: isCombination ? '组合编码' : '商品编码',
          key: 'goodsNo',
          dataIndex: 'goodsNo',
          width: ColumnWidth.Common,
        },
        {
          title: isCombination ? '组合名称' : '商品名称',
          key: 'goodsName',
          dataIndex: 'goodsName',
          width: ColumnWidth.Common,
        },
        ...(needSkuColumns
          ? [
              {
                title: '规格编码',
                key: 'code',
                dataIndex: 'code',
                width: ColumnWidth.Common,
              },
              {
                title: '规格名称',
                key: 'name',
                dataIndex: 'name',
                width: ColumnWidth.Common,
              },
            ]
          : []),
        {
          title: '失败原因',
          key: 'failureReason',
          dataIndex: 'failureReason',
        },
      ],
    });
    return;
  }

  if (continueCallback) {
    void continueCallback();
    return;
  }

  msgSuccess(msgText);
  reload?.();
  return;
};

/**
 * 平台铺货资料相关批量操作结果反馈
 * @param res 批量操作结果
 * @param reload 刷新方法
 * @param msgText 成功提示信息
 */
export const goodsStoreInfoBatchOperationResult = ({
  res,
  reload,
  msgText = '修改成功',
  continueCallback,
  tableId,
  customizeHeaderContent,
}: GoodsBatchOperationResultOptions) => {
  const { data } = res;
  if (!data) {
    msgSuccess(msgText);
    reload?.();
    return;
  }

  if (data?.failList && data?.failList?.length > 0) {
    batchOperationConfirm({
      response: res,
      tableId,
      copyKey: 'goodsNo',
      continueName: '继续修改',
      customizeHeaderContent,
      showPartitionTitle: false,
      tablePartitionClassName: 'pt-0',
      modalProps: {
        width: modalWidthBySizeType.l,
      },
      continueCallback,
      reload,
      getTableColumns: () => [
        {
          title: '商品编码',
          key: 'goodsNo',
          dataIndex: 'goodsNo',
          width: ColumnWidth.Common,
        },
        {
          title: '资料名称',
          key: 'goodsName',
          dataIndex: 'goodsName',
          width: ColumnWidth.Common,
        },
        {
          title: '规格编码',
          key: 'code',
          dataIndex: 'code',
          width: ColumnWidth.Common,
        },
        {
          title: '规格名称',
          key: 'name',
          dataIndex: 'name',
          width: ColumnWidth.Common,
        },
        {
          title: '失败原因',
          key: 'failureReason',
          dataIndex: 'failureReason',
        },
      ],
    });
    return;
  }
  if (continueCallback) {
    void continueCallback();
    return;
  }

  msgSuccess(msgText);
  reload?.();
  return;
};

/**
 * 计算子品能组成的组合商品数量
 * @param originQuality 组合商品的子品需求配置，格式：{ 子品ID: 需要数量 }
 * @param availableQuality 现有子品库存，格式：{ 子品ID: 现有数量 }
 * @returns 能组成的组合商品数量
 *
 * @example
 * // 组合商品C需要：A商品2个，B商品3个
 * const requirements = { 'A': 2, 'B': 3 };
 * // 现有：A商品1个，B商品2个
 * const stock = { 'A': 1, 'B': 2 };
 * const count = calculateCombinationGoodsCount(requirements, stock);
 * // 返回: 0 (因为A不够，只有1个但需要2个)
 *
 * @example
 * // 现有：A商品4个，B商品7个
 * const stock2 = { 'A': 4, 'B': 7 };
 * const count2 = calculateCombinationGoodsCount(requirements, stock2);
 * // 返回: 2 (A可以组成2个，B可以组成2个，取最小值)
 */
export function calculateCombinationGoodsCount(
  originQuality: Record<string, number>,
  availableQuality: Record<string, number>,
): number {
  // 如果没有子品需求，返回0
  if (!originQuality || Object.keys(originQuality).length === 0) {
    return 0;
  }

  let minCount = Infinity;

  // 遍历每个子品的需求
  for (const [componentId, requiredQty] of Object.entries(originQuality)) {
    // 如果需要数量为0或负数，跳过
    if (requiredQty <= 0) {
      continue;
    }

    // 获取现有库存数量，如果没有活着为负数，则为0
    const availableQty =
      (availableQuality[componentId] || 0) <= 0
        ? 0
        : availableQuality[componentId] || 0;

    // 计算当前子品能组成多少个组合商品（向下取整）
    const possibleCount = Math.floor(availableQty / requiredQty);

    // 取最小值
    minCount = Math.min(minCount, possibleCount);

    // 如果任何一个子品不够组成1个，可以提前返回0
    if (possibleCount === 0) {
      return 0;
    }
  }

  // 如果minCount还是Infinity，说明没有有效的子品需求，返回0
  return minCount === Infinity ? 0 : minCount;
}
