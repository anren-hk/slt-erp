import { useCallback } from 'react';
import {
  type LayoutConfigItem,
  setLayoutConfigById,
  getLayoutConfigById,
  type NestedStructure,
} from '../utils/layoutConfigStore';
import { useGlobalSetting } from '../../hooks/useGlobalSetting';

/**
 * 主要处理操作后，缓存数据和接口调用
 */
export const useLayoutChange = (id: string) => {
  const { saveTableSetting } = useGlobalSetting();

  const setLayoutConfig = useCallback(
    (data: LayoutConfigItem) => {
      setLayoutConfigById(id, { ...data, type: 'table' });
    },
    [id],
  );

  const onSaveLayoutConfig = useCallback(() => {
    const layoutConfig = getLayoutConfigById(id);

    saveTableSetting(id, layoutConfig);
  }, [id, saveTableSetting]);

  /**
   * 列宽变化
   */
  const onColumnsWidthChange = useCallback(
    (data: { key: string; parentKey?: string; width: number }) => {
      const layoutConfig = getLayoutConfigById(id);
      const { parentKey, key, width } = data;

      const columnsWidth = updateNestedStructure(
        layoutConfig.columnsWidth ?? [],
        key,
        width,
        parentKey,
      );

      setLayoutConfig({
        columnsWidth,
      });
    },
    [id, setLayoutConfig],
  );

  /**
   * 列显隐变化
   */
  const onColumnsHiddenChange = useCallback(
    (data: LayoutConfigItem['columnsHidden']) => {
      setLayoutConfig({
        columnsHidden: data,
      });
    },
    [setLayoutConfig],
  );

  /**
   * 列排序变化
   * @description 排序需要处理，直接存储排序后顺序
   */
  const onColumnsOrderChange = useCallback(
    (data: LayoutConfigItem['columnsOrder']) => {
      setLayoutConfig({
        columnsOrder: data,
      });
    },
    [setLayoutConfig],
  );

  /**
   * 列固定变化
   * 固定需要处理
   */
  const onColumnsFixedChange = useCallback(
    (data: LayoutConfigItem['columnsFixed']) => {
      setLayoutConfig({
        columnsFixed: data,
      });
    },
    [setLayoutConfig],
  );

  /**
   * 列名变化
   * @description 只记录变化数据，每次操作只会变化一条数据
   */
  const onColumnsNameChange = useCallback(
    (data: LayoutConfigItem['columnsName']) => {
      setLayoutConfig({
        columnsName: data,
      });
    },
    [setLayoutConfig],
  );

  /**
   * 分页数量变化
   */
  const onPageSizeChange = useCallback(
    (size: LayoutConfigItem['pageSize']) => {
      setLayoutConfig({ pageSize: size });
    },
    [setLayoutConfig],
  );

  return {
    onColumnsWidthChange,
    onColumnsHiddenChange,
    onColumnsOrderChange,
    onColumnsFixedChange,
    onColumnsNameChange,
    onSaveLayoutConfig,
    onPageSizeChange,
  };
};

/**
 * 通用递归更新函数
 */
function updateNestedStructure<T>(
  structure: NestedStructure<T>[],
  key: string,
  value: T,
  parentKey?: string,
): NestedStructure<T>[] {
  // 没有 parentKey → 顶层更新
  if (!parentKey) {
    const exists = structure.find((item) => item.key === key);

    if (exists) {
      return structure.map((item) =>
        item.key === key ? { ...item, value } : item,
      );
    }
    return [...structure, { key, value }];
  }

  // 有 parentKey → 递归更新到子级
  let foundParent = false;

  const updated = structure.map((item) => {
    if (item.key === parentKey) {
      foundParent = true;

      const updatedChildren = updateNestedStructure(
        item.children ?? [],
        key,
        value,
      );

      return { ...item, children: updatedChildren };
    }

    if (item.children && item.children.length > 0) {
      return {
        ...item,
        children: updateNestedStructure(item.children, key, value, parentKey),
      };
    }

    return item;
  });

  // 如果没找到父节点，说明 parentKey 不存在 → 直接新增一个父节点
  if (!foundParent) {
    return [
      ...updated,
      {
        key: parentKey,
        children: [{ key, value }],
      },
    ];
  }

  return updated;
}
