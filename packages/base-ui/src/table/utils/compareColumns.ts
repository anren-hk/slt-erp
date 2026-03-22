import type { SettingDataType } from '../components/columnsSetting/type';
import type { TableColumnType } from '../types';
import { PLACEHOLDER, ROW_INDEX } from './constant';
import type { NestedStructure, OrderStructure } from './layoutConfigStore';

export const compareColumns = <RecordType>(
  originalColumns: TableColumnType<RecordType>[],
  settingData: SettingDataType[],
) => {
  const orderChanged = checkOrderChanged(originalColumns, settingData);

  let columnsOrder: OrderStructure[] = [];

  if (orderChanged) {
    // 如果存在排序变化，需要全量存储
    columnsOrder = extractOrderStructure(settingData);
  }

  const { columnsHidden, columnsName, columnsFixed } = compareNestedColumns(
    originalColumns,
    settingData,
  );

  return {
    columnsOrder,
    columnsHidden,
    columnsName,
    columnsFixed,
  };
};

/**
 * 检查列顺序是否发生变化（递归比较树结构）
 */
const checkOrderChanged = <RecordType>(
  original: TableColumnType<RecordType>[],
  setting: SettingDataType[],
): boolean => {
  // 过滤掉特殊列
  const filteredOriginal = original.filter(
    (col) => col.key !== ROW_INDEX && col.key !== PLACEHOLDER,
  );

  if (filteredOriginal.length !== setting.length) {
    return true;
  }

  for (let i = 0; i < filteredOriginal.length; i++) {
    const originalCol = filteredOriginal[i];
    const settingCol = setting[i];

    if (originalCol.key !== settingCol.key) {
      // 这里在做本层对比，所以不需要添加父级的层级
      return true;
    }

    // 递归检查子列
    if (originalCol.children || settingCol.children) {
      const originalChildren = originalCol.children || [];
      const settingChildren = settingCol.children || [];

      if (checkOrderChanged(originalChildren, settingChildren)) {
        return true;
      }
    }
  }

  return false;
};

/**
 * 提取排序结构（只保留 key 和 children）
 */
const extractOrderStructure = (items: SettingDataType[]): OrderStructure[] => {
  return items.map((item) => {
    const result: OrderStructure = { key: item.key };

    if (item.children && item.children.length > 0) {
      result.children = extractOrderStructure(item.children);
    }

    return result;
  });
};

const compareNestedColumns = <RecordType>(
  original: TableColumnType<RecordType>[],
  setting: SettingDataType[],
): {
  columnsHidden: NestedStructure<boolean>[];
  columnsName: NestedStructure<string>[];
  columnsFixed: NestedStructure<boolean>[];
} => {
  const columnsHidden: NestedStructure<boolean>[] = [];
  const columnsName: NestedStructure<string>[] = [];
  const columnsFixed: NestedStructure<boolean>[] = [];

  setting.forEach((settingCol) => {
    const originalCol = original.find((col) => col.key === settingCol.key);

    if (!originalCol) {
      return;
    }

    // hidden
    const hiddenChanged = !originalCol.hidden !== !!settingCol.visible;
    if (hiddenChanged) {
      columnsHidden.push({
        key: settingCol.key,
        value: !settingCol.visible,
      });
    }

    // name
    if (originalCol.title !== settingCol.showTitle) {
      columnsName.push({
        key: settingCol.key,
        value: settingCol.showTitle as string,
      });
    }

    // fixed 主要是存在 right 的情况
    const fixedChanged = !!originalCol.fixed !== !!settingCol.fixed;
    if (fixedChanged) {
      columnsFixed.push({
        key: settingCol.key,
        value: settingCol.fixed as boolean,
      });
    }

    // 递归处理 children
    if (settingCol.children && settingCol.children.length > 0) {
      const originalChildren = originalCol.children || [];
      const childResult = compareNestedColumns(
        originalChildren,
        settingCol.children,
      );

      if (childResult.columnsHidden.length > 0) {
        const target = columnsHidden.find((c) => c.key === settingCol.key);
        if (target) {
          target.children = childResult.columnsHidden;
        } else {
          columnsHidden.push({
            key: settingCol.key,
            children: childResult.columnsHidden,
          });
        }
      }

      if (childResult.columnsName.length > 0) {
        const target = columnsName.find((c) => c.key === settingCol.key);
        if (target) {
          target.children = childResult.columnsName;
        } else {
          columnsName.push({
            key: settingCol.key,
            children: childResult.columnsName,
          });
        }
      }

      if (childResult.columnsFixed.length > 0) {
        const target = columnsFixed.find((c) => c.key === settingCol.key);
        if (target) {
          target.children = childResult.columnsFixed;
        } else {
          columnsFixed.push({
            key: settingCol.key,
            children: childResult.columnsFixed,
          });
        }
      }
    }
  });

  return { columnsHidden, columnsName, columnsFixed };
};
