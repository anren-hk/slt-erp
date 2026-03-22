import { formatColumnsSetting, type TableColumnType } from '@slt/base-ui';
import type { ExportConfigApi } from './ExportTask';
import type { BossTaskExportParams, ExportColumnItem } from '@slt/services';
import { isNil } from 'lodash-es';

/**
 * 过滤不需要导出的列
 */
const transformColumns = (id: string, columns: TableColumnType<any>[]) => {
  const filterColumns = (
    columns: TableColumnType<any>[],
  ): TableColumnType<any>[] => {
    return columns
      ?.filter((col) => {
        // 如果列是隐藏的，但是需要导出，则返回true
        if (col.hidden && !isNil(col.needExport) && col.needExport) {
          return true;
        }

        const colExport = col.needExport ?? true;
        // 过滤一下col，过滤掉hidden=true的、过滤掉特殊列如rowIndex/placeholder、过滤掉export=false的
        return (
          !col.hidden &&
          ![
            'rowIndex',
            'placeholder',
            'action',
            'actions',
            'operate',
            'operation',
          ].includes(col.key) &&
          colExport
        );
      })
      .map((col) => {
        // 如果有children，递归过滤children
        if (col.children && col.children.length > 0) {
          return {
            ...col,
            children: filterColumns(col.children),
          };
        }
        return col;
      });
  };

  return filterColumns(formatColumnsSetting(id, columns));
};

/**
 * 递归转换columns数据
 */
const transformColumnsRecursively = (
  columns: TableColumnType<any>[],
): ExportColumnItem[] => {
  return columns.reduce<ExportColumnItem[]>((acc, col) => {
    if (col.exportSplittedKeys) {
      col.exportSplittedKeys.forEach((item) => {
        acc.push({
          exportColumn: item.dataIndex,
          exportShowName: item.title,
        });
      });
    } else {
      const exportShowName = col.title ?? '';
      const exportColumn =
        (col.exportKey ??
          (Array.isArray(col.dataIndex)
            ? col.dataIndex.at(-1)
            : col.dataIndex) ??
          col.key) + '';
      acc.push({
        exportColumn,
        exportShowName,
        ...(col.children && col.children.length > 0
          ? { children: transformColumnsRecursively(col.children) }
          : {}),
      });
    }

    return acc;
  }, []);
};

/**
 * 根据table id，当前列表columns，生成导出需要的columns params参数
 */
export const getExportColumnsParams = (params: {
  /** 主表table id */
  tableId?: string;
  /** 主表table columns */
  columns?: TableColumnType<any>[];
  /** 关联表参数id、columns */
  relatedTable?: ExportConfigApi['relatedTable'];
}) => {
  const { tableId, columns, relatedTable } = params;

  if (!tableId || !columns) {
    return {};
  }

  const exportColumnsParams: Pick<
    BossTaskExportParams,
    'userExportConfigs' | 'detailExportConfigs'
  > = {
    userExportConfigs: [],
  };

  // 主表原列数据根据用户配置转换
  const tableColumns = transformColumns(tableId, columns);

  if (tableColumns) {
    exportColumnsParams.userExportConfigs =
      transformColumnsRecursively(tableColumns);
  }

  if (relatedTable) {
    const relatedTableColumns = transformColumns(
      relatedTable.id,
      relatedTable.columns ?? [],
    );
    if (relatedTableColumns) {
      exportColumnsParams.detailExportConfigs =
        transformColumnsRecursively(relatedTableColumns);
    }
  }

  return exportColumnsParams;
};
