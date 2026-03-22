import {
  getLayoutConfigById,
  setLayoutConfigById,
  type LayoutConfigItem,
  useGlobalSetting,
  msgSuccess,
  msgError,
} from '@slt/base-ui';
import { useBoolean, useMemoizedFn } from 'ahooks';
import { cloneDeep } from 'lodash-es';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import type { QueryFormListItem } from '../QueryForm.types';

export interface UseQueryFormSettingsResult {
  /**
   * 最终用于渲染的列表（已合并配置）
   */
  finalList: QueryFormListItem[];
  /**
   * 是否显示设置弹窗
   */
  settingsModalVisible: boolean;
  /**
   * 打开设置弹窗
   */
  openSettingsModal: () => void;
  /**
   * 关闭设置弹窗
   */
  closeSettingsModal: () => void;
  /**
   * 保存配置
   */
  saveSettings: (config: LayoutConfigItem) => void;
}

/**
 * 提取 Label 的逻辑
 * Priority 1: settingsConfig.label
 * Priority 2: formItemProps.label
 * Fallback: key
 */
export const getLabel = (item: QueryFormListItem): string => {
  if (item.settingsConfig?.label) {
    return item.settingsConfig.label;
  }

  const label = item.formItemProps?.label;
  if (typeof label === 'string' || typeof label === 'number') {
    return String(label);
  }
  // 无法提取复杂组件的 label，返回 key 或 默认文案
  return item.key || '未命名条件';
};

export const useQueryFormSettings = (
  list: QueryFormListItem[],
  tableId?: string,
): UseQueryFormSettingsResult => {
  const [visible, { setTrue: open, setFalse: close }] = useBoolean(false);
  const { saveFormSetting } = useGlobalSetting();

  // 内部维护一个 trigger 用于触发重渲染 (当 store 变化时)
  // 注意：layoutConfigStore 是 mutable 的，需要外部触发更新或订阅
  // 这里暂时简化为 open modal 时读取最新，或者 save 后读取最新
  // 为了实时响应（如果 store 只有内存态），我们需要一个状态来存 config
  const [config, setConfig] = useState<LayoutConfigItem>(() =>
    tableId ? getLayoutConfigById(tableId) : {},
  );

  // 初始化加载配置
  useEffect(() => {
    if (tableId) {
      const current = getLayoutConfigById(tableId);
      setConfig(cloneDeep(current));
    }
  }, [tableId]); // 仅在 tableId 变化时重新加载，后续更新由 save 触发

  const saveSettings = useMemoizedFn((newConfig: LayoutConfigItem) => {
    try {
      if (!tableId) {
        return;
      }

      setLayoutConfigById(tableId, newConfig);
      setConfig(cloneDeep(newConfig));
      close();
      // 保存到后端
      saveFormSetting(tableId, newConfig);
      msgSuccess('设置成功');
    } catch (_) {
      msgError('设置失败');
    }
  });

  /**
   * 核心合并逻辑
   */
  const finalList = useMemo(() => {
    if (!tableId) {
      return list;
    }

    const rawMap = new Map<string, QueryFormListItem>();
    list.forEach((item) => {
      // 必须有 Key 才能参与配置
      if (item.key && !item.formItemProps?.hidden) {
        rawMap.set(item.key, item);
      }
    });

    const mergedList: QueryFormListItem[] = [];
    const processedKeys = new Set<string>();

    const { columnsOrder = [], columnsHidden = [] } = config;

    // 1. 根据 Order 有序构建
    columnsOrder.forEach((orderItem) => {
      const item = rawMap.get(orderItem.key);
      if (item) {
        const isHidden = columnsHidden.some(
          (hiddenItem) => hiddenItem.key === orderItem.key && hiddenItem.value,
        );

        mergedList.push({
          ...item,
          formItemProps: {
            ...item.formItemProps,
            hidden: isHidden ? true : item.formItemProps?.hidden,
          },
        });
        processedKeys.add(orderItem.key);
      }
    });

    // 2. 追加未配置的新字段 (按原顺序)
    list.forEach((item) => {
      if (item.key && !processedKeys.has(item.key)) {
        // 检查显隐配置 (可能没有 Order 但有 Hidden 配置? 理论上 Order 应包含所有)
        // 兼容一下只有 Hidden 的情况
        const isHidden = columnsHidden.some(
          (hiddenItem) => hiddenItem.key === item.key && hiddenItem.value,
        );

        mergedList.push({
          ...item,
          formItemProps: {
            ...item.formItemProps,
            hidden: isHidden ? true : item.formItemProps?.hidden,
          },
        });
      } else if (!item.key) {
        // 没有 key 的项直接保留，不参与配置，且通常放在最后?
        // 这是一个问题，如果代码里把没 Key 的放在前面，这里会变成最后。
        // 为了保持代码顺序的相对稳定性，如果这里不做复杂处理，只能 append。
        // *修正策略*：
        // 如果要完全尊重 Order，那么 mergedList 已经排好了。
        // 如果要尊重代码原顺序中“非配置项”的位置，算法会很复杂。
        // 简化策略：非配置项 (No Key) 和 新增项 (New Key) 都追加在后面。
        mergedList.push(item);
      }
    });
    return mergedList
      .filter((el) => !el.settingsConfig?.ignore)
      .sort((a, b) => {
        const aHidden = Boolean(a.formItemProps?.hidden);
        const bHidden = Boolean(b.formItemProps?.hidden);
        if (aHidden && !bHidden) {
          return 1;
        }
        if (!aHidden && bHidden) {
          return -1;
        }
        return 0;
      });
  }, [list, tableId, config]);

  return {
    finalList,
    settingsModalVisible: visible,
    openSettingsModal: open,
    closeSettingsModal: close,
    saveSettings,
  };
};
