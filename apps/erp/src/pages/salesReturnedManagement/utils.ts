import type { SaleReturnBillDetailDTO } from '@slt/services';
import { parseJSON } from '@slt/base-utils';
import { calculateCombinationGoodsCount } from '@/utils/goods';
import { msgWarn } from '@slt/base-ui';

export const expandedTableRowKey = 'uid';

/**
 * 解析商品扩展信息中的原始数量
 */
const parseOriginQuality = (extJson: string | undefined): number => {
  return (
    parseJSON<{ originQuality: number }>(extJson ?? '', 'object')
      ?.originQuality ?? 0
  );
};

/**
 * 处理组合商品
 */
const processCombinationGoods = (
  item: SaleReturnBillDetailDTO,
  canReturnCombinationMap: Map<string, number>,
): SaleReturnBillDetailDTO | null => {
  if (!item.detailList?.length) {
    return null;
  }

  // 构建子品原始数量和可退数量映射
  const originQualityMap: Record<string, number> = {};
  const availableQualityMap: Record<string, number> = {};

  for (const detail of item.detailList) {
    const detailId = detail.id ?? '';
    originQualityMap[detailId] = parseOriginQuality(detail.extJson);
    availableQualityMap[detailId] = detail.returnableNum ?? 0;
  }

  // 计算可组成的组合品数量
  const combinationCount = calculateCombinationGoodsCount(
    originQualityMap,
    availableQualityMap,
  );

  if (combinationCount <= 0) {
    return null;
  }

  // 记录组合品可退数量
  canReturnCombinationMap.set(
    item[expandedTableRowKey] ?? '',
    combinationCount,
  );

  return {
    ...item,
    returnableNum: combinationCount,
  };
};

/**
 * 处理子品
 */
const processChildGoods = (
  item: SaleReturnBillDetailDTO,
  canReturnCombinationMap: Map<string, number>,
): SaleReturnBillDetailDTO => {
  const parentReturnableNum = canReturnCombinationMap.get(
    item[`parent_${expandedTableRowKey}`] ?? '',
  );

  // 如果父级组合品可以退货，计算子品的退货数量
  if (parentReturnableNum) {
    const originQuality = parseOriginQuality(item.extJson);
    return {
      ...item,
      returnableNum: originQuality * parentReturnableNum,
    };
  }

  // 父级组合品不能退货，子品作为单品处理
  // 创建新对象，移除 isChild 标记
  const { isChild, parentDetailId, ...restItem } = item;
  return restItem as SaleReturnBillDetailDTO;
};

/**
 * 预处理选择的商品
 *
 * 处理逻辑：
 * 1. 过滤可退数量 <= 0 的商品
 * 2. 组合品：检查子品是否能组成至少一个完整组合品
 *    - 能组成：记录组合品及其子品
 *    - 不能组成：子品作为单品退货
 * 3. 子品：
 *    - 如果父组合品可退：计算对应数量
 *    - 如果父组合品不可退：作为单品退货
 * 4. 单品：直接返回
 *
 * @param list 选择的商品列表
 * @returns 预处理后的商品列表
 */
export const preprocessSelectedGoods = (
  list: SaleReturnBillDetailDTO[],
): SaleReturnBillDetailDTO[] => {
  // 记录可退的组合品及其数量
  const canReturnCombinationMap = new Map<string, number>();
  const result: SaleReturnBillDetailDTO[] = [];
  let hasInvalidGoods = false;
  // 第一遍遍历：处理组合品和单品
  for (const item of list) {
    // 过滤可退数量无效的商品
    if ((item.returnableNum ?? 0) <= 0) {
      hasInvalidGoods = true;
      continue;
    }

    if (item.isBom) {
      // 处理组合商品
      const processedItem = processCombinationGoods(
        item,
        canReturnCombinationMap,
      );
      if (processedItem) {
        result.push(processedItem);
      }
    } else {
      if (item.isChild) {
        // 处理子品
        result.push(processChildGoods(item, canReturnCombinationMap));
      } else {
        // 处理普通单品（非子品）
        result.push({ ...item });
      }
    }
  }
  if (hasInvalidGoods) {
    msgWarn('存在未退回数量为0的商品，已自动过滤');
  }
  return result;
};
