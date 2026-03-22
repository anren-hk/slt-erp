import {
  Badge,
  CloseOutlined,
  Condition,
  Empty,
  Flex,
  LeftOutlined,
  List,
  RightOutlined,
  type TableColumnType,
  Typography,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { clsx } from 'clsx';
import {
  type ForwardedRef,
  forwardRef,
  type Key,
  type ReactElement,
  type ReactNode,
  useCallback,
  useDeferredValue,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { BizTable } from '../table/BizTable';
import { useRowSelection } from '../table/hooks/useRowSelection';
import { type BizTableRef } from '../table/types';
import VirtualList from 'rc-virtual-list';
import { useStyles } from './styles';
import {
  type CrossPageSelectTableProps,
  type CrossPageSelectTableRef,
} from './types';

/**
 * @description 跨页勾选列表
 * @author anye
 * @date 2024-11-11
 */
const CrossPageSelectTableComponent = <
  DataType extends CommonRecord,
  ParamsType extends CommonRecord = CommonRecord,
>(
  props: CrossPageSelectTableProps<DataType, ParamsType>,
  ref: ForwardedRef<CrossPageSelectTableRef<DataType>>,
) => {
  const {
    wrapperClassName,
    bizTable,
    panel,
    selectionType,
    checkOnRow = false,
    wrapperDomHeight = 500,
    clearSelectedRowsWhenPageSizeChange = true,
  } = props;
  const {
    search: searchProps,
    table: tableProps,
    treeProps,
    ...restBizTableProps
  } = bizTable;
  const {
    columnsSetting = false,
    rowSelection,
    rowKey = 'id',
    columns,
    ...restTableProps
  } = tableProps;

  const [panelOpen, setPanelOpen] = useState(false);

  const tableRef = useRef<BizTableRef<DataType>>(null);

  const { styles } = useStyles();
  const {
    rowSelection: finalRowSelection,
    selectedData,
    getSelectedRowData,
    setSelectedRowData,
  } = useRowSelection({
    rowKey,
    rowSelection,
  });

  const deferredSelectedRows = useDeferredValue(selectedData.selectedRows);

  const getRowKeyValue = useCallback(
    (record: DataType): Key => {
      const value =
        typeof rowKey === 'function'
          ? rowKey(record)
          : record[rowKey as keyof DataType];
      return value;
    },
    [rowKey],
  );

  const onClickDelete = useCallback(
    (record: DataType) => {
      const selected = getSelectedRowData().selectedRows;
      const newVals = selected.filter(
        (r) => getRowKeyValue(r) !== getRowKeyValue(record),
      );
      setSelectedRowData(newVals);
    },
    [getRowKeyValue, getSelectedRowData, setSelectedRowData],
  );

  const onClickSidePanel = useCallback(() => {
    setPanelOpen((prev) => !prev);
  }, []);

  /**行点击选中/取消选中事件处理 */
  const onRowClick = useCallback(
    (row: DataType) => {
      const rowDisabled = finalRowSelection?.getCheckboxProps?.(row).disabled;
      /** 是否支持整行选中 */
      const canRowCheck = !rowDisabled && checkOnRow;
      if (canRowCheck) {
        if (selectionType === 'radio') {
          setSelectedRowData([row]);
        } else {
          const oldKeys = getSelectedRowData().selectedRowKeys;
          const oldRows = getSelectedRowData().selectedRows;
          const rowKeyVal = getRowKeyValue(row) as string;
          const newRows = oldKeys.includes(rowKeyVal)
            ? oldRows?.filter((item) => rowKeyVal !== getRowKeyValue(item))
            : [...oldRows, row];
          setSelectedRowData(newRows);
        }
      }
    },
    [
      checkOnRow,
      finalRowSelection,
      getRowKeyValue,
      getSelectedRowData,
      selectionType,
      setSelectedRowData,
    ],
  );

  const onPageSizeChange = useCallback(() => {
    if (clearSelectedRowsWhenPageSizeChange) {
      setSelectedRowData([]);
    }
  }, [clearSelectedRowsWhenPageSizeChange, setSelectedRowData]);

  const panelContent = useMemo((): ReactNode => {
    if (!panel || selectionType !== 'checkbox') {
      return null;
    }

    const { title: panelTitle, nameKey } = panel || {};

    const listHeader: ReactElement = (
      <Flex vertical={false} justify="space-between" className="mx-sm">
        <Typography.Text className="text-base font-strong">
          {panelTitle}
        </Typography.Text>
        <Typography.Link
          onClick={() => {
            setSelectedRowData([]);
          }}
        >
          清空
        </Typography.Link>
      </Flex>
    );

    return (
      <div className="absolute bottom-0 right-0 top-0 z-20">
        <List
          className={clsx(
            styles.selectedList,
            twMerge(
              'h-full overflow-y-auto overflow-x-clip rounded-l-lg border-solid border-border-secondary bg-white transition-all',
              panelOpen ? 'w-[200px] border' : 'w-0 opacity-0',
            ),
          )}
          header={listHeader}
          size="small"
        >
          <Condition visible={panelOpen ? !deferredSelectedRows.length : false}>
            <Empty description="暂无数据" className="absolute mx-0 w-full" />
          </Condition>
          <VirtualList
            data={deferredSelectedRows}
            itemKey={getRowKeyValue}
            className={panelOpen ? '!px-sm' : ''}
            itemHeight={37}
            height={wrapperDomHeight - 50}
          >
            {(item, index) => {
              const merchantName = `${
                typeof nameKey === 'function'
                  ? nameKey(item, index)
                  : item[nameKey]
              }`;
              return (
                <List.Item
                  className="rounded-sm !px-xs hover:bg-primary-bg"
                  actions={[
                    <CloseOutlined
                      key="delete"
                      className="cursor-pointer hover:text-primary"
                      onClick={() => {
                        onClickDelete(item);
                      }}
                    />,
                  ]}
                >
                  <Typography.Text ellipsis title={merchantName}>
                    {merchantName}
                  </Typography.Text>
                </List.Item>
              );
            }}
          </VirtualList>
        </List>
        <Flex
          justify="center"
          align="center"
          className={styles.selected_btn}
          onClick={onClickSidePanel}
        >
          <Typography.Text className="text-[13px] text-primary">
            已选
            {panelOpen ? <RightOutlined /> : <LeftOutlined />}
          </Typography.Text>
          {deferredSelectedRows.length ? (
            <div className="relative">
              <Flex align="center" className={styles.selected_badge}>
                <Typography.Text className="whitespace-nowrap text-[12px] text-white">
                  {deferredSelectedRows.length}
                </Typography.Text>
              </Flex>
            </div>
          ) : null}
        </Flex>
      </div>
    );
  }, [
    panel,
    selectionType,
    styles.selectedList,
    styles.selected_btn,
    styles.selected_badge,
    panelOpen,
    deferredSelectedRows,
    getRowKeyValue,
    wrapperDomHeight,
    onClickSidePanel,
    setSelectedRowData,
    onClickDelete,
  ]);

  const tableColumns = useMemo((): Array<TableColumnType<DataType>> => {
    return [...columns];
  }, [columns]);

  const wrapperDomRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    getSelectedRowData,
    setSelectedRows: setSelectedRowData,
    getWrapperDomHeight: () => {
      return wrapperDomRef.current?.clientHeight;
    },
  }));

  return (
    <div
      ref={wrapperDomRef}
      className={twMerge('relative', clsx(wrapperClassName))}
    >
      <BizTable<DataType, ParamsType>
        {...restBizTableProps}
        className="px-sm"
        table={{
          tableRef,
          ...restTableProps,
          columns: tableColumns,
          columnsSetting,
          rowKey,
          rowSelection: { ...finalRowSelection, showSelectedCount: false },
          onRow: (record) => {
            return {
              onClick: () => onRowClick(record),
            };
          },
        }}
        search={searchProps}
        treeProps={
          treeProps
            ? {
                ...treeProps,
                height: wrapperDomHeight - 54,
                style: { maxHeight: tableProps.scroll?.y, ...treeProps?.style },
              }
            : undefined
        }
        clearSelectedOnQuery={false}
        onPageSizeChange={onPageSizeChange}
      />

      {panelContent}
    </div>
  );
};

export const CrossPageSelectTable = forwardRef(
  CrossPageSelectTableComponent,
) as <
  DataType extends CommonRecord,
  ParamsType extends CommonRecord = CommonRecord,
>(
  props: CrossPageSelectTableProps<DataType, ParamsType> & {
    ref?: ForwardedRef<CrossPageSelectTableRef<DataType>>;
  },
) => ReturnType<typeof CrossPageSelectTableComponent>;
