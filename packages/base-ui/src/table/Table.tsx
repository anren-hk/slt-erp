import { isFirefox, type CommonRecord } from '@slt/base-utils';
import { Table as AntdTable, ConfigProvider, Flex, Typography } from 'antd';
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactElement,
} from 'react';
import { TableSummary } from './components/TableSummary';
import { useBatchCopy } from './hooks/useBatchCopy';
import { useFormatColumns } from './hooks/useFormatColumns';
import { useTableRowClicked } from './hooks/useTableRowClicked';
import type { TableColumnType, TableProps, TableSummaryParams } from './types';
import { PLACEHOLDER } from './utils/constant';
import { PLACEHOLDER as PLACEHOLDER_SYMBOL, SortOrderByType } from '@slt/utils';
import { useCorrectPosition } from './hooks/useCorrectPosition';
import { usePagination } from './hooks/usePagination';
import type { ColumnTitle } from 'antd/es/table/interface';
import { Condition } from '../condition/Condition';
import { IconFont } from '../iconFont/IconFont';
import { useTableScrollY } from './hooks/useTableScrollY';

const sortIconClass =
  'cursor-pointer text-sm group-hover:opacity-100 w-[20px] flex justify-center';

export const TableComponent = <RecordType,>(
  props: TableProps<RecordType>,
): ReactElement => {
  const {
    className,
    components,
    columns,
    columnEmptyText,
    antdTableProps,
    sortParams,
    onTableSort,
  } = useFormatColumns(props);
  const {
    rowKey,
    summary,
    rowSelection,
    autoScrollY = false,
    batchCopyTooltip,
  } = antdTableProps;
  const { fieldName: currentSortField, orderBy: currentSortOrder } =
    sortParams?.order || {};

  const newRowKey = useMemo(() => rowKey || 'id', [rowKey]);

  const { getPrefixCls } = useContext(ConfigProvider.ConfigContext);

  const { onRow, onChange, rowClassName } = useTableRowClicked({
    autoRowClickStyle: antdTableProps?.autoRowClickStyle,
    rowKey: newRowKey,
    dataSource: antdTableProps.dataSource,
    rowClassName: antdTableProps?.rowClassName,
    needRowClickStyle: antdTableProps?.needRowClickStyle,
    onRow: antdTableProps?.onRow,
    onChange: antdTableProps?.onChange,
  });

  const { getColumnData } = useBatchCopy({
    dataSource: antdTableProps?.dataSource,
  });

  /** 批量复制整列&排序图标 */
  const renderTitle = useCallback(
    (column: TableColumnType<RecordType>): ColumnTitle<RecordType> => {
      const { batchCopy, sort, key } = column;

      if (!batchCopy && !sort) {
        return column.title;
      }

      const sorted = currentSortField === key;
      const isAscend = sorted && currentSortOrder === SortOrderByType.Ascend;
      const isDescend = sorted && currentSortOrder === SortOrderByType.Descend;
      const sortKey = typeof sort === 'object' ? sort.fieldName : key;

      return (
        <Flex justify="space-between" align="center" className="group">
          <Typography.Paragraph
            className="!mb-0 flex"
            copyable={
              batchCopy
                ? {
                    text: async () => {
                      const res = await getColumnData(column?.key);
                      return res ? res : ' ';
                    },
                    tooltips: batchCopyTooltip,
                  }
                : false
            }
          >
            {column.title as string}
          </Typography.Paragraph>
          <Condition visible={!!sort}>
            <Flex vertical>
              <IconFont
                type={isAscend ? 'icon-sanjiao2' : 'icon-sanjiao3'}
                className={`${sortIconClass} ${isAscend || isDescend ? '' : 'opacity-0'}`}
                onClick={() => {
                  const params = {
                    fieldName: sortKey,
                    orderBy: SortOrderByType.Ascend,
                  };
                  onTableSort?.(isAscend ? undefined : params);
                }}
              />
              <IconFont
                type={isDescend ? 'icon-sanjiao4' : 'icon-sanjiao1'}
                className={`${sortIconClass} ${isAscend || isDescend ? '' : 'opacity-0'}`}
                onClick={() => {
                  const params = {
                    fieldName: sortKey,
                    orderBy: SortOrderByType.Descend,
                  };
                  onTableSort?.(isDescend ? undefined : params);
                }}
              />
            </Flex>
          </Condition>
        </Flex>
      );
    },
    [
      currentSortField,
      currentSortOrder,
      batchCopyTooltip,
      getColumnData,
      onTableSort,
    ],
  );

  // 处理空值默认用'-'占位显示
  const columnsWithDefaults = useMemo(() => {
    return columns.map((column) => ({
      ...column,
      title: renderTitle(column as TableColumnType<RecordType>),
      render: (text: any, record: any, index: number) => {
        if (column.key === PLACEHOLDER) {
          return null;
        }
        if (!columnEmptyText) {
          return text;
        }

        const renderedText = column.render
          ? column.render(text, record, index)
          : text;
        const displayText = columnEmptyText.includes(renderedText as string)
          ? PLACEHOLDER_SYMBOL
          : renderedText;

        if (
          !column.render &&
          (column as TableColumnType<RecordType>)?.rowCopy &&
          displayText !== PLACEHOLDER_SYMBOL
        ) {
          return <Typography.Text copyable>{displayText}</Typography.Text>;
        }

        return column.title ? displayText : null;
      },
    }));
  }, [columns, renderTitle, columnEmptyText]);

  const getSummary = useCallback(() => {
    const summaryType = Object.prototype.toString.call(summary);
    switch (summaryType) {
      case '[object Function]':
        return summary;
      case '[object Object]': {
        const { summaryData, hasRowSelection } =
          (summary as TableSummaryParams) || {};
        if (!summaryData || Object.keys(summaryData).length === 0) {
          return undefined;
        }
        return (responseData: CommonRecord[]) => {
          if (!responseData || responseData.length === 0) {
            return null;
          }

          return (
            <AntdTable.Summary fixed>
              <TableSummary
                tableColumns={
                  columnsWithDefaults as TableColumnType<RecordType>[]
                }
                hasRowSelection={hasRowSelection}
                summaryData={summaryData}
                responseData={responseData}
              />
            </AntdTable.Summary>
          );
        };
      }
      default:
        return undefined;
    }
  }, [columnsWithDefaults, summary]);

  const { tableRef } = useCorrectPosition(antdTableProps.virtual);

  const { pagination } = usePagination(props.id, antdTableProps.pagination);

  const existDataSource = useMemo(
    () => !!antdTableProps.dataSource?.length,
    [antdTableProps.dataSource?.length],
  );

  const { scrollY: autoCalcScrollY } = useTableScrollY({
    id: antdTableProps.id,
    tableRef,
    needCalc: autoScrollY && !antdTableProps.scroll?.y,
    virtual: antdTableProps.virtual,
  });

  const scrollY = useMemo(() => {
    if (antdTableProps.scroll?.y) {
      return antdTableProps.scroll?.y;
    }

    if (autoScrollY) {
      return autoCalcScrollY;
    }
  }, [antdTableProps.scroll?.y, autoScrollY, autoCalcScrollY]);

  const scroll = useMemo(() => {
    return {
      x: '100%',
      scrollToFirstRowOnChange: true,
      ...antdTableProps.scroll,
      y: scrollY,
    };
  }, [antdTableProps.scroll, scrollY]);

  useEffect(() => {
    if (!antdTableProps.virtual) {
      return;
    }

    let isFirst = true;
    let timer: NodeJS.Timeout | null = null;

    const tableDom = tableRef.current?.nativeElement;

    const virtualListHolderDom = tableDom?.querySelector<HTMLDivElement>(
      `.${getPrefixCls()}-table-tbody-virtual-holder`,
    );

    const virtualListDom = tableDom?.querySelector<HTMLDivElement>(
      `.${getPrefixCls()}-table-tbody-virtual-holder>div`,
    );

    const scrollContainerDom = tableDom?.querySelector<HTMLDivElement>(
      `.${getPrefixCls()}-table-tbody-virtual-scroll-container`,
    );

    const extraHeightDom = tableDom?.querySelector<HTMLDivElement>(
      `.${getPrefixCls()}-table-tbody-virtual-extra-height`,
    );

    const observer = new ResizeObserver((entries) => {
      // inlineSize 对应宽度，blockSize 对应高度
      const entryWidth = entries?.[0]?.borderBoxSize?.[0]
        ? entries?.[0]?.borderBoxSize[0].inlineSize
        : entries?.[0]?.contentRect.width;
      const entryHeight = entries?.[0]?.borderBoxSize?.[0]
        ? entries?.[0]?.borderBoxSize[0].blockSize
        : entries?.[0]?.contentRect.height;

      if (entryWidth === 0 && entryHeight === 0) {
        return;
      }

      const height = entries[0].contentBoxSize?.[0]
        ? entries[0].contentBoxSize[0].blockSize
        : entries?.[0]?.contentRect.height;

      const extraHeight = height - (scrollContainerDom?.clientHeight ?? 0);

      if (isFirst) {
        isFirst = false;

        if (extraHeightDom) {
          extraHeightDom.style.height = `${extraHeight < 0 ? 0 : extraHeight}px`;
        }

        return;
      }

      if (timer) {
        clearTimeout(timer);
      }

      timer = setTimeout(() => {
        timer = null;
        if (extraHeightDom) {
          extraHeightDom.style.height = `${extraHeight < 0 ? 0 : extraHeight}px`;
        }
      }, 300);
    });

    if (virtualListDom) {
      observer.observe(virtualListDom);
    }

    let rafId: number;

    const handleScroll = (e: Event) => {
      cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const top = (e.target as HTMLDivElement).scrollTop;
        tableRef.current?.scrollTo({ top });
      });
    };

    if (scrollContainerDom) {
      scrollContainerDom.addEventListener('scroll', handleScroll, {
        passive: true,
      });
    }

    const handleWheel = (e: WheelEvent) => {
      /**阻止虚拟列表原有纵向滚动事件 */
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.stopPropagation();
        //firefox需要手动更新父元素的scrollTop值
        if (isFirefox() && scrollContainerDom) {
          scrollContainerDom.scrollBy(0, e.deltaY);
        }
      }
    };

    if (virtualListHolderDom) {
      virtualListHolderDom.addEventListener('wheel', handleWheel, true);
    }

    return () => {
      if (virtualListDom) {
        observer.unobserve(virtualListDom);
      }

      if (scrollContainerDom) {
        scrollContainerDom.removeEventListener('scroll', handleScroll);
      }

      if (virtualListHolderDom) {
        virtualListHolderDom.removeEventListener('wheel', handleWheel, true);
      }
    };
    /**
     * scroll.y 处理表格滚动高度变化
     * existDataSource 存在时才能获取到渲染虚拟列表的DOM
     */
  }, [
    existDataSource,
    tableRef,
    scroll.y,
    antdTableProps.virtual,
    getPrefixCls,
  ]);

  return (
    <AntdTable<RecordType>
      {...antdTableProps}
      {...(rowSelection
        ? { rowSelection: { ...rowSelection, columnWidth: 48 } }
        : {})}
      rowKey={newRowKey}
      className={className}
      columns={columnsWithDefaults}
      components={components}
      scroll={scroll}
      onRow={onRow}
      onChange={onChange}
      rowClassName={rowClassName}
      ref={tableRef}
      summary={
        summary
          ? (getSummary() as (data: readonly RecordType[]) => React.ReactNode)
          : undefined
      }
      pagination={pagination}
    />
  );
};
