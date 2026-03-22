import { useMemo } from 'react';
import type { TableProps } from '../types';
import { useStyles } from '../useStyles';
import {
  filterHiddenColumns,
  formatColumnsKey,
  formatColumnsTitle,
  formatColumnsWidth,
} from '../utils/formatColumns';
import { useColumnsSetting } from './useColumnsSetting';
import { useResizableHeader } from './useResizableHeader';

export const useFormatColumns = <RecordType>(props: TableProps<RecordType>) => {
  const {
    resizableHeader,
    columnsSetting,
    showBorder = true,
    columns: propsColumns,
    className: propsClassName,
    components: pComponents,
    columnEmptyText = ['', null, undefined],
    sortParams,
    onTableSort,
    ...antdTableProps
  } = props;

  const { styles, cx } = useStyles();

  const isDefaultSummary = useMemo(() => {
    if (!antdTableProps?.summary) {
      return true;
    }

    const summaryType = Object.prototype.toString.call(antdTableProps.summary);
    if (summaryType === '[object Object]') {
      return false;
    }
    return true;
  }, [antdTableProps.summary]);

  const formattedColumns = useMemo(() => {
    const formattedKeyColumns = filterHiddenColumns(
      formatColumnsKey(propsColumns),
    );

    return formatColumnsWidth(formattedKeyColumns, resizableHeader ?? true);
  }, [propsColumns, resizableHeader]);

  const {
    className: resizableClassName,
    components,
    columns: resizableColumns,
  } = useResizableHeader(props, formattedColumns);

  const { columns: settingColumns } = useColumnsSetting(
    {
      id: props.id,
      columnsSetting,
      resizableHeader,
    },
    resizableColumns,
  );

  // 最后处理表格列标题
  const columns = useMemo(() => {
    return formatColumnsTitle(settingColumns);
  }, [settingColumns]);

  const finalComponents = useMemo(() => {
    return { ...components, ...pComponents };
  }, [components, pComponents]);

  /**是否存在表头分组 */
  const hasHeaderGroup = useMemo(() => {
    return !!columns?.find((item) => !!item?.children?.length);
  }, [columns]);

  return {
    className: cx(
      resizableClassName,
      propsClassName,
      showBorder && 'border border-solid border-fill-secondary',
      !isDefaultSummary && styles.tableHasSummaryData,
      styles.tableNeedFullHeight,
      hasHeaderGroup && styles.tableHeaderGroup,
    ),
    components: finalComponents,
    columnEmptyText,
    columns,
    antdTableProps,
    sortParams,
    onTableSort,
  };
};
