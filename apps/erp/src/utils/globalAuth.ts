/** 全局权限处理工具函数 */
// ============================== 成本查看权限 start ==============================

import type { SummaryColumnFields } from '@slt/biz-ui';
import { NO_GLOBAL_COST_AUTH_TEXT } from '@slt/utils';

interface CostAuthConfig {
  /** 需要成本权限的字段 key 列表 */
  costAuthKeys?: string[];
  /** 成本权限 */
  costVisible: boolean;
}

/** 成本查看权限 */
export function withColumnCostAuth<T extends { key: string }>(
  columns: T[],
  config: CostAuthConfig,
): T[] {
  const { costAuthKeys = [], costVisible } = config;

  return columns.map((col) => {
    if (!costAuthKeys.includes(col.key)) {
      return col;
    }

    // 无权限时，覆盖 render 返回 ***
    if (!costVisible) {
      return {
        ...col,
        render: () => NO_GLOBAL_COST_AUTH_TEXT,
      } as T;
    }

    return col;
  });
}

/**
 * 创建成本权限列
 * @description 支持 TableColumnType 和 EditableTableColumnType
 */
export function createCostAuthColumn<T extends { key: string }>(
  column: T,
  costVisible: boolean,
): T {
  if (!costVisible) {
    return {
      ...column,
      render: () => NO_GLOBAL_COST_AUTH_TEXT,
    };
  }
  return column;
}

/**
 * 合计栏成本权限处理
 * @description 与 withColumnCostAuth 配套使用
 */
export function withSummaryCostAuth(
  summaryFields: SummaryColumnFields[],
  config: CostAuthConfig,
): SummaryColumnFields[] {
  const { costAuthKeys = [], costVisible } = config;

  return summaryFields.map((field) => {
    if (costAuthKeys.includes(field.key)) {
      return { ...field, costVisible };
    }
    return field;
  });
}

// ============================== 成本查看权限 end ==============================
