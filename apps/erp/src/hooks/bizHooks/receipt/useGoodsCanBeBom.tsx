import { parseJSON } from '@slt/base-utils';
import { msgWarn } from '@slt/base-ui';

export const expandedTableRowKey = 'uid';

/**
 * 商品基础类型约束
 */
type ReturnGoodsBase = {
  id?: string;
  uid?: string;
  returnableNum?: number;
  isBom?: boolean;
  isChild?: boolean;
  extJson?: string;
  parentDetailId?: string;
  detailList?: ReturnGoodsBase[];
  [key: string]: unknown;
};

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
const processCombinationGoods = <T extends ReturnGoodsBase>(
  item: T,
  canReturnCombinationMap: Map<string, number>,
): T | null => {
  if (!item.detailList?.length) {
    return null;
  }

  /**
   * 新逻辑：
   * - 子品“未退回数量(returnableNum)”与 extJson.originQuality 的比例一致 => 组合品展示
   * - 比例不一致 => 拆成单品展示（即：不返回组合品，子品会走单品逻辑）
   *
   * 这里“比例一致”按“可组成的套数一致”判断：
   * - 每个子品都必须满足 originQuality > 0
   * - 每个子品都必须满足 returnableNum % originQuality === 0
   * - 每个子品的 (returnableNum / originQuality) 必须完全相等
   */
  let combinationCount: number | null = null;
  for (const detail of item.detailList) {
    const originQuality = parseOriginQuality(detail.extJson);
    const available = detail.returnableNum ?? 0;

    if (originQuality <= 0 || available <= 0) {
      combinationCount = null;
      break;
    }
    if (available % originQuality !== 0) {
      combinationCount = null;
      break;
    }

    const currentCount = available / originQuality;
    if (combinationCount === null) {
      combinationCount = currentCount;
    } else if (combinationCount !== currentCount) {
      combinationCount = null;
      break;
    }
  }

  // 比例不一致/无法组成有效组合 => 不展示组合品（后续子品会按单品处理）
  if (!combinationCount || combinationCount <= 0) {
    return null;
  }

  // 记录组合品可退数量
  // 同时以 uid 和 id 作为 key，支持子商品通过 parent_uid 或 parentDetailId 查找
  const itemUid = item[expandedTableRowKey] ?? '';
  const itemId = item.id ?? '';
  if (itemUid) {
    canReturnCombinationMap.set(itemUid, combinationCount);
  }
  if (itemId) {
    canReturnCombinationMap.set(itemId, combinationCount);
  }

  return {
    ...item,
    returnableNum: combinationCount,
  };
};

/**
 * 处理子品
 */
const processChildGoods = <T extends ReturnGoodsBase>(
  item: T,
  canReturnCombinationMap: Map<string, number>,
): T => {
  // 优先通过 parent_uid 查找，如果找不到则通过 parentDetailId 查找
  const parentUid = item[`parent_${expandedTableRowKey}`] as string | undefined;
  const parentDetailId = item.parentDetailId;
  const parentReturnableNum =
    (parentUid && canReturnCombinationMap.get(parentUid)) ||
    (parentDetailId && canReturnCombinationMap.get(parentDetailId)) ||
    undefined;

  // 如果父级组合品可以退货，计算子品的退货数量
  // 保留 parent_uid 和 parentDetailId，确保子商品能正确关联到父组合商品
  if (parentReturnableNum) {
    const originQuality = parseOriginQuality(item.extJson);
    return {
      ...item,
      returnableNum: originQuality * parentReturnableNum,
      // 确保保留关联字段
      [`parent_${expandedTableRowKey}`]: parentUid,
      parentDetailId: parentDetailId,
    };
  }

  // 父级组合品不能退货，子品作为单品处理
  // 创建新对象，移除 isChild 标记
  const {
    isChild: _isChild,
    parentDetailId: _parentDetailId,
    ...restItem
  } = item;

  return { ...restItem } as T;
};

/**
 * 预处理选择的商品（通用函数）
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
export function preprocessSelectedGoods<T extends ReturnGoodsBase>(
  list: T[],
): T[] {
  // 记录可退的组合品及其数量
  const canReturnCombinationMap = new Map<string, number>();
  // 记录处理后的组合品，用于后续按顺序插入子商品
  const processedCombinationMap = new Map<string, T>();
  const result: T[] = [];
  // 记录待处理的子商品和普通单品
  const pendingChildren: T[] = [];
  const pendingSingles: T[] = [];

  let hasInvalidGoods = false;
  /**
   * 两遍遍历，避免 list 顺序导致"子品先于父组合品"时无法正确判断：
   * - 第一遍：只处理组合品（isBom），并写入 canReturnCombinationMap 和 processedCombinationMap
   * - 第二遍：处理子品/单品；若父组合品存在，则按组合品套数回填子品数量，否则拆成单品
   * - 最后：按照组合品的顺序，将子商品插入到对应的组合品后面
   */

  // 第一遍：只处理组合品（父）
  for (const item of list) {
    // 过滤可退数量无效的商品
    if ((item.returnableNum ?? 0) <= 0) {
      hasInvalidGoods = true;
      continue;
    }

    if (!item.isBom) {
      continue;
    }

    const processedItem = processCombinationGoods(
      item,
      canReturnCombinationMap,
    );
    if (processedItem) {
      const itemUid = processedItem[expandedTableRowKey] ?? '';
      const itemId = processedItem.id ?? '';
      // 记录处理后的组合品，用于后续查找
      if (itemUid) {
        processedCombinationMap.set(itemUid, processedItem);
      }
      if (itemId) {
        processedCombinationMap.set(itemId, processedItem);
      }

      result.push(processedItem);
    }
  }

  // 第二遍：处理子品/单品
  for (const item of list) {
    // 过滤可退数量无效的商品
    if ((item.returnableNum ?? 0) <= 0) {
      continue;
    }

    // 组合品（父）已在第一遍处理，避免重复
    if (item.isBom) {
      continue;
    }

    if (item.isChild) {
      const processedChild = processChildGoods(item, canReturnCombinationMap);
      // 如果子商品仍然标记为 isChild，说明找到了父组合商品，需要插入到父组合商品后面
      if (processedChild.isChild) {
        pendingChildren.push(processedChild);
      } else {
        // 子商品被拆成单品，按普通单品处理
        pendingSingles.push(processedChild);
      }

      continue;
    }

    // 普通单品（非子品）
    pendingSingles.push({ ...item });
  }

  // 按照组合品的顺序，将子商品插入到对应的组合品后面
  // 创建一个新的结果数组，保持组合品和其子商品的顺序
  const finalResult: T[] = [];
  const processedChildrenSet = new Set<string>();

  // 先添加组合品，并立即添加其子商品
  for (const combinationItem of result) {
    finalResult.push(combinationItem);
    const combinationUid = combinationItem[expandedTableRowKey] ?? '';
    const combinationId = combinationItem.id ?? '';

    // 查找属于该组合品的子商品
    for (const childItem of pendingChildren) {
      const childParentUid = childItem[`parent_${expandedTableRowKey}`] as
        | string
        | undefined;
      const childParentDetailId = childItem.parentDetailId;
      const childUid = childItem[expandedTableRowKey] ?? '';

      // 如果子商品属于当前组合品，且尚未处理
      // 子商品的 parent_uid 应该匹配组合商品的 uid
      // 子商品的 parentDetailId 应该匹配组合商品的 id
      if (
        !processedChildrenSet.has(childUid) &&
        ((childParentUid && childParentUid === combinationUid) ||
          (childParentDetailId && childParentDetailId === combinationId))
      ) {
        finalResult.push(childItem);
        processedChildrenSet.add(childUid);
      }
    }
  }

  // 添加剩余的子商品（如果还有未匹配的）
  for (const childItem of pendingChildren) {
    const childUid = childItem[expandedTableRowKey] ?? '';
    if (!processedChildrenSet.has(childUid)) {
      finalResult.push(childItem);
    }
  }

  // 最后添加普通单品
  finalResult.push(...pendingSingles);

  if (hasInvalidGoods) {
    msgWarn('存在未退回数量为0的商品，已自动过滤');
  }

  return finalResult;
}
