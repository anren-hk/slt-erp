import {
  CollapsibleSplitter,
  Condition,
  DownOutlined,
  Dropdown,
  Flex,
  Form,
  RightOutlined,
  // getLayoutConfigById,
  Table,
  Typography,
  useDesignToken,
  VerticalSplitPane,
  type CollectionNameOptionConfigDTO,
  // useLayoutChange,
  type FilterValue,
  type PaginationProps,
  // type PaginationProps,
  type SorterResult,
  type TableCurrentDataSource,
  type TablePaginationConfig,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { ToastVO } from '@slt/services';
import {
  BIZ_TABLE_FORM_ID,
  getUniqueTableId,
  handleSearchFormKeyDown,
  type TableSortParams,
} from '@slt/utils';
import { clsx } from 'clsx';
import React, {
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { twMerge } from 'tailwind-merge';
import {
  BatchResultConfirmModal,
  type BatchResultConfirmModalRef,
} from '../batchOperationRes/BatchResultConfirmModal';
import { QueryForm } from '../queryForm/QueryForm';
import { ExportTask } from './components/exportButton/ExportTask';
import { PaginationArea } from './components/PaginationArea';
import { ToolbarArea } from './components/ToolbarArea';
import { useFetchData } from './hooks/useFetchData';
import { useRowEdit } from './hooks/useRowEdit';
import { useRowSelection } from './hooks/useRowSelection';
import { useRowContextMenu } from './hooks/useRowContextMenu';
import { useStyles } from './styles';
import type { BizTableColumnType, InternalTableProps } from './types';
import { stringify } from './utils/stringify';
import { cloneDeep, isNil } from 'lodash-es';
import { getExportColumnsParams } from './components/exportButton/utils';
import { QuerySchemeContextProvider } from '../queryScheme/hooks/useQuerySchemeContext';
import { QuerySchemeTabs } from '../queryScheme/QuerySchemeTabs';
import { CreateScheme } from '../queryScheme/CreateQueryScheme';
import { QuerySchemeConfig } from '../queryScheme/QuerySchemeConfig';
import { useQueryScheme } from '../queryScheme/hooks/useQueryScheme';

const AUTO_VIRTUAL_THRESHOLD = 20;

export const InternalTable = <
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
>(
  props: InternalTableProps<DTO, RequestParams>,
) => {
  const {
    globalTableId,
    tableWrapperClassName,
    className,
    search,
    showRowIndex = true,
    renderIndex,
    requestConfig,
    extraQuery,
    bottomView,
    table,
    toolbar,
    manualRequest,
    isTableFullScreen = true,
    clearSelectedOnQuery = false,
    clearSelectedOnReset,
    summaryData,
    summaryApi,
    summaryExtraParams,
    exportConfig,
    expandButtonConfig,
    splitterProps,
    offAdaptiveHeight,
    renderTotalExtraNode,
    onPageSizeChange: propsOnPageSizeChange,
    rowEditConfig,
    rowContextMenu,
    verticalSplitPaneConfig,
  } = props;
  const { styles, cx } = useStyles();
  const {
    searchColumns = [],
    initialValues,
    form: propsForm,
    style: propsFormStyle,
    defaultExpand,
    layout = 'horizontal',
    className: formClassName = '',
    beforeTriggerQuery,
    proportion: formProportion,
    enableQuerySettings = false,
    enableFormAnchorPoint = false,
    querySchemeConfig,
    showQueryBtnLoading = false,
    ...restFormProps
  } = search || {};

  const {
    defaultSize = 280,
    minSize = 280,
    maxSize = 280,
    ...restConfig
  } = verticalSplitPaneConfig || {};

  const {
    rowSelection: propsRowSelection,
    tableRef,
    wrapperClassName,
    extraScrollY,
    showBorder = true,
    pagination = {},
    rowKey = 'id',
    onChange,
  } = table;

  /**左侧展开/收起状态 */
  const [collapsed, setCollapsed] = useState(false);
  const [formSearch, setFormSearch] = useState<CommonRecord>({});
  const bizTableRef = useRef<HTMLDivElement>(null);
  const userQueryClickRef = useRef(false);

  const batchQueryConfirmModalRef = useRef<BatchResultConfirmModalRef>(null);

  const isLayoutVertical = useMemo(() => layout === 'vertical', [layout]);

  const tableId = useMemo(
    () => globalTableId ?? getUniqueTableId(table.id),
    [table.id, globalTableId],
  );

  // const { pageSize: cachePageSize } = getLayoutConfigById(tableId);

  const [defaultForm] = Form.useForm<RequestParams>();
  const { onContextMenu, ContextMenuDom } = useRowContextMenu<DTO>({
    rowContextMenu,
  });

  const form = propsForm ?? defaultForm;

  const token = useDesignToken();

  const {
    mySchemeList,
    shareSchemeList,
    createSchemeRef,
    activeKey,
    dropdownActiveKey,
    isMyQuerySchemeLoading,
    isShareQuerySchemeLoading,
    currentCount,
    onTabChange,
    onDropdownChange,
    onCheckFormValues,
    onCreateQueryScheme,
    onSortQueryScheme,
    onShowQueryScheme,
    onDelQueryScheme,
    onCopyQueryScheme,
    onShareQueryScheme,
    onUnshareQueryScheme,
    onRefreshMyScheme,
    onRefreshShareScheme,
    onClearActiveScheme,
  } = useQueryScheme<RequestParams, DTO>({
    form: propsForm,
    tableRef,
    searchColumns,
    initialValues,
    ...(querySchemeConfig || {}),
  });

  /**查询方案数据 */
  const querySchemeValues = useMemo(() => {
    return {
      mySchemeList,
      shareSchemeList,
      isMyQuerySchemeLoading,
      isShareQuerySchemeLoading,
      onCheckFormValues,
      onCreateQueryScheme,
      onShowQueryScheme,
      onSortQueryScheme,
      onDelQueryScheme,
      onCopyQueryScheme,
      onShareQueryScheme,
      onUnshareQueryScheme,
      onRefreshMyScheme,
      onRefreshShareScheme,
    };
  }, [
    isMyQuerySchemeLoading,
    isShareQuerySchemeLoading,
    mySchemeList,
    onCheckFormValues,
    onCopyQueryScheme,
    onCreateQueryScheme,
    onDelQueryScheme,
    onRefreshMyScheme,
    onRefreshShareScheme,
    onShareQueryScheme,
    onShowQueryScheme,
    onSortQueryScheme,
    onUnshareQueryScheme,
    shareSchemeList,
  ]);

  const selectionProps = useRowSelection<DTO>({
    rowKey,
    hasSummary: Boolean(summaryData || table?.summary),
    rowSelection:
      propsRowSelection === false
        ? undefined
        : {
            showSelectedCount: true, // 默认为true
            ...propsRowSelection,
          },
  });

  const batchQueryFieldsConfig = useMemo(() => {
    if (!requestConfig || !requestConfig.needHandleBatchQuery) {
      return [];
    }

    if (requestConfig.batchQueryFieldsConfig) {
      return requestConfig.batchQueryFieldsConfig;
    }

    return searchColumns.reduce<{ label: string; fieldName: string }[]>(
      (acc, column) => {
        if (column.type === 'batchInput') {
          acc.push({
            label: column.formItemProps?.label as string,
            fieldName: column.formItemProps?.name as string,
          });
        } else if (column.type === 'collection') {
          (
            column.fieldProps?.nameOptions as CollectionNameOptionConfigDTO[]
          )?.map((op) => {
            if (op.type === 'batchInput') {
              acc.push({
                label: op.formItemProps?.label,
                fieldName: op.formItemProps?.name,
              });
            }
          });
        }

        return acc;
      },
      [],
    );
  }, [searchColumns, requestConfig]);

  const batchQueryConfirm = useCallback((data?: ToastVO[]) => {
    batchQueryConfirmModalRef.current?.showBatchQueryConfirmModal(data);
  }, []);

  const onRequestFinally = useCallback(() => {
    userQueryClickRef.current = false;
    if (requestConfig && 'onRequestFinally' in requestConfig) {
      requestConfig.onRequestFinally?.();
    }
  }, [requestConfig]);

  const requestExtraParams = useMemo(() => {
    if (!requestConfig) {
      return {};
    }

    // 把 needHandleBatchQuery 参数提前取出来，不参与effects的判断
    // 重新构造一下params，否则在传给useFetchData的时候，extraParams的needHandleBatchQuery也是被删掉的
    const extraParams = { ...(requestConfig.extraParams ?? {}) };
    if ('needHandleBatchQuery' in extraParams) {
      delete extraParams.needHandleBatchQuery;
    }
    return extraParams;
  }, [requestConfig]);

  // TODO: situ 20241028 - 处理请求
  // TODO: situ 20241029 - 需要将sorters和filters等参数传入
  // 拿到的就是dataSource或者其他对于dataSource的处理，如reload等，参考proTable的useFetchData
  const action = useFetchData({
    manualRequest,
    summaryApi,
    summaryExtraParams,
    summaryData,
    showRowIndex,
    form,
    requestConfig:
      requestConfig === false
        ? { api: { url: '' } }
        : {
            ...requestConfig,
            extraParams: {
              // 放在最前面，避免覆盖业务自己传入的
              ...(userQueryClickRef.current
                ? { needHandleBatchQuery: true }
                : {}),
              ...extraQuery,
              ...requestConfig.extraParams,
            } as unknown as Partial<RequestParams>,
            onRequestFinally,
          },
    effects: [
      stringify(extraQuery),
      stringify(requestConfig !== false ? requestExtraParams : {}),
      stringify(formSearch),
      // stringify(proFilter),
      // stringify(proSort),
    ],
    // TODO: situ 20250625 - 功能暂时注释
    // defaultPageSize: cachePageSize ?? defaultPageSize,
    defaultPageSize: pagination ? pagination?.defaultPageSize : undefined,
    batchQueryConfirm,
    tableId,
  });

  const isVirtualOnceRef = useRef(false);
  const virtual = useMemo(() => {
    if (typeof table.virtual !== 'undefined') {
      return table.virtual;
    }

    const currentShouldVirtual =
      action.pageInfo.pageSize > AUTO_VIRTUAL_THRESHOLD;
    //如果大于阈值，开启虚拟滚动
    if (currentShouldVirtual) {
      isVirtualOnceRef.current = true;
    }
    //对于已经开启过虚拟的列表不再切回实表
    return currentShouldVirtual || isVirtualOnceRef.current;
  }, [action.pageInfo.pageSize, table.virtual]);

  const tableSummaryData = useMemo(() => {
    if (summaryApi) {
      return action.summaryResData;
    }
    return summaryData;
  }, [action.summaryResData, summaryApi, summaryData]);

  const finalColumns = useMemo(() => {
    if (showRowIndex) {
      return [
        {
          title: '序号',
          dataIndex: 'rowIndex',
          key: 'rowIndex',
          align: 'center',
          fixed: true,
          width: 'rowIndex',
          hideInSearch: true,
          render: (_: number, record: DTO, index: number) => {
            if (renderIndex) {
              return renderIndex(_, record, index);
            }

            return record.rowIndex ? record.rowIndex : index + 1;
          },
        },
        ...table.columns,
      ] as BizTableColumnType<DTO>[];
    }
    return table.columns;
  }, [table.columns, showRowIndex, renderIndex]);

  const {
    columns: editColumns,
    components: editComponents,
    onRow: editOnRow,
    onResetRowEditState,
  } = useRowEdit<DTO>({
    ...rowEditConfig,
    columns: finalColumns,
    rowKey,
    dataSource: action.dataSource,
    virtual,
    trigger: 'rowClick',
    setDataSource: action.setDataSource,
    tableContainerRef: bizTableRef,
    tableOnRow: table.onRow,
  });
  /** 重置勾选 */
  const clearSelectedRows = useCallback(() => {
    if (!clearSelectedOnQuery) {
      return;
    }

    selectionProps.setSelectedRowData([]);
  }, [clearSelectedOnQuery, selectionProps]);

  const finalOnRow = useCallback(
    (record: DTO, index?: number) => {
      const baseOnRow = editOnRow
        ? (editOnRow(record, index) as React.HTMLAttributes<any>)
        : (table.onRow?.(record, index) as React.HTMLAttributes<any>);

      if (!rowContextMenu) {
        return baseOnRow || {};
      }

      const originalOnContextMenu = baseOnRow?.onContextMenu;

      return {
        ...baseOnRow,
        onContextMenu: (e: React.MouseEvent) => {
          originalOnContextMenu?.(e as any);
          onContextMenu(e, record);
        },
      };
    },
    [editOnRow, table, rowContextMenu, onContextMenu],
  );

  const handleTriggerQuery = useCallback(
    (values: CommonRecord) => {
      // 触发查询，清空勾选
      selectionProps.setSelectedRowData([]);
      action.setPageInfo({
        current: 1,
      });

      setFormSearch({
        _t: new Date().getTime(),
        ...values,
      });
      onResetRowEditState();
    },
    [action, selectionProps, onResetRowEditState],
  );

  const handleFormFinish = useCallback(
    (values: CommonRecord) => {
      if (beforeTriggerQuery) {
        // 在触发查询之前做一些额外操作，外部控制触发查询的时机
        beforeTriggerQuery(() => handleTriggerQuery(values));
      } else {
        handleTriggerQuery(values);
      }
    },
    [handleTriggerQuery, beforeTriggerQuery],
  );

  const handleTableSort = useCallback(
    (params?: TableSortParams['order']) => {
      action.setSortParams(params);
      action.setPageInfo({ current: 1 });
      setFormSearch((prev) => ({ ...prev, _t: new Date().getTime() }));
    },
    [action],
  );

  const handleReset = useCallback(() => {
    clearSelectedRows();
    typeof search === 'object' && search.onReset?.();

    form.resetFields();
    setFormSearch({});

    // 重置页码及排序同时触发列表请求
    action.setPageInfo({
      current: 1,
    });
    action.setSortParams();
    expandButtonConfig?.clearOnClick();
    onResetRowEditState();
    /**重置选中的查询方案 */
    onClearActiveScheme();
  }, [
    clearSelectedRows,
    search,
    form,
    action,
    expandButtonConfig,
    onResetRowEditState,
    onClearActiveScheme,
  ]);

  const handleQuery = useCallback(
    (params: CommonRecord) => {
      form.setFieldsValue(params);
      onResetRowEditState();
      form.submit();
    },
    [form, onResetRowEditState],
  );

  const handleQueryClick = useCallback(() => {
    // 用户手动点击查询按钮
    userQueryClickRef.current = true;
  }, []);

  const reload = useCallback(
    (resetPageIndex?: boolean) => {
      // 如果为 true，回到第一页
      if (resetPageIndex) {
        action.setPageInfo({
          current: 1,
        });
      }

      // reload 清空勾选
      selectionProps.setSelectedRowData([]);

      setFormSearch({
        ...formSearch,
        _t: new Date().getTime(),
      });
      // await action.reload();
    },
    [action, formSearch, selectionProps],
  );

  const handleRestSortParams = useCallback(() => {
    action.setSortParams();
  }, [action]);

  useImperativeHandle(
    tableRef,
    () => ({
      reload,
      silentReload: action.silentReload,
      // TODO: situ 20241104 - filter重置
      reset: handleReset,
      resetSort: handleRestSortParams, // 单独重置排序参数
      query: handleQuery, // 手动设置表单数据并且执行查询
      getSelectedRows: selectionProps.getSelectedRowData,
      setSelectedRows: selectionProps.setSelectedRowData,
      getDataSource: () => action.dataSource,
      getRequestParams: () => action.getRequestParams(),
      getSortParams: () => action?.sortParams,
      setPageInfo: action.setPageInfo,
      resetRowEditState: onResetRowEditState,
      getExportColumnsParams: getExportColumnsParams,
      getPageInfo: () => {
        return {
          ...action.pageInfo,
          total: action.total,
        };
      },
    }),
    [
      action,
      handleQuery,
      handleReset,
      reload,
      handleRestSortParams,
      selectionProps.getSelectedRowData,
      selectionProps.setSelectedRowData,
      onResetRowEditState,
    ],
  );

  const handlePaginationChange = useCallback(
    (current: number, pageSize: number) => {
      clearSelectedRows();
      onResetRowEditState();
      action.setPageInfo({
        current,
        pageSize,
      });

      setFormSearch((prev) => ({
        ...prev,
        _t: new Date().getTime(),
      }));
    },
    [action, clearSelectedRows, onResetRowEditState],
  );

  const handleTableChange = useCallback(
    (
      pagination: TablePaginationConfig,
      filters: Record<string, FilterValue | null>,
      sorter: SorterResult<DTO> | SorterResult<DTO>[],
      extra: TableCurrentDataSource<DTO>,
    ) => {
      onChange?.(pagination, filters, sorter, extra);

      //TODO-排序统一方案待后端,目前排序场景外部：订单处理-店铺商品匹配弹窗中
      // if (!isEmpty(sorter)) {
      //   const { field, order } = sorter as SorterResult<DTO>;
      //   const obj =
      //     field && order
      //       ? ({
      //           [field as string]: order,
      //         } as Record<string, SortOrder>)
      //       : {};
      //   action.setSorterInfo(obj);
      // }
    },
    [onChange],
  );

  // TODO: situ 20250625 - 功能暂时注释
  // const { onPageSizeChange, onSaveLayoutConfig } = useLayoutChange(tableId);

  const handlePageSizeChange: PaginationProps['onShowSizeChange'] = useCallback(
    (_: number, size: number) => {
      // 切换页码后重置勾选
      selectionProps.setSelectedRowData([]);
      propsOnPageSizeChange?.();

      // TODO: situ 20250625 - 功能暂时注释
      // onPageSizeChange(size);
      // onSaveLayoutConfig();
    },
    [selectionProps, propsOnPageSizeChange],
  );

  const handleOnRest = useCallback(() => {
    selectionProps.setSelectedRowData([]);
  }, [selectionProps]);

  const selectedTotal = useMemo(() => {
    if (typeof selectionProps.rowSelection?.showSelectedCount === 'number') {
      return selectionProps.rowSelection?.showSelectedCount;
    }
    return selectionProps.selectedData.selectedRows.length;
  }, [
    selectionProps.rowSelection?.showSelectedCount,
    selectionProps.selectedData.selectedRows.length,
  ]);

  const handleChildrenKey = useCallback(
    (finalColumns: BizTableColumnType<Record<string, any>>[], format = '') => {
      const deepList = cloneDeep(finalColumns);
      const data = deepList.map((item) => {
        // 如果有 children 并且 children 是数组
        if (item?.children && Array.isArray(item?.children)) {
          // 修改父项的 key
          if (item.key) {
            item.key = item.key.split(format)[0];
          }

          // 处理子项的 key
          item.children.forEach((child) => {
            if (child.key) {
              child.key = child.key.split(format)[0];
            }
          });
        }

        return item;
      });

      return data;
    },
    [],
  );

  /**左侧展开/收起 */
  const onCollapsedChange = useCallback((value: boolean) => {
    setCollapsed(value);
  }, []);

  /**查询方案管理 */
  const querySchemeConfigNode = useMemo(() => {
    return querySchemeConfig?.type ? (
      <QuerySchemeContextProvider value={querySchemeValues}>
        <Dropdown
          menu={{
            items: [
              {
                key: '1',
                label: <CreateScheme ref={createSchemeRef} />,
              },
              {
                key: '2',
                label: <QuerySchemeConfig />,
              },
            ],
          }}
        >
          <Typography.Link className="text-primary">
            生成方案 <DownOutlined />
          </Typography.Link>
        </Dropdown>
      </QuerySchemeContextProvider>
    ) : null;
  }, [createSchemeRef, querySchemeConfig, querySchemeValues]);

  const renderExportIcon = useCallback(() => {
    // 没有传exportConfig配置，则不展示导出按钮
    if (!exportConfig) {
      return null;
    }

    const { current, pageSize } = action.pageInfo;
    let columns = finalColumns as BizTableColumnType<Record<string, any>>[];

    if (exportConfig.childrenKey) {
      columns = handleChildrenKey(
        finalColumns as BizTableColumnType<Record<string, any>>[],
        exportConfig.childrenKey,
      );
    }

    return (
      <ExportTask
        exportConfig={{
          ...exportConfig,
          extraParams: { page: current, pageSize, ...exportConfig.extraParams },
          tableId,
          columns: columns,
        }}
        tableRef={tableRef}
      />
    );
  }, [
    action.pageInfo,
    exportConfig,
    finalColumns,
    handleChildrenKey,
    tableId,
    tableRef,
  ]);

  const toolbarContent = useMemo(() => {
    if (!toolbar && !exportConfig) {
      return null;
    }

    return {
      ...toolbar, // 保留原有的 toolbar 配置
      top: (
        <>
          {querySchemeConfig?.type ? (
            <QuerySchemeTabs
              tabList={mySchemeList}
              activeKey={activeKey}
              dropdownActiveKey={dropdownActiveKey}
              currentCount={currentCount}
              onTabChange={onTabChange}
              onDropdownChange={onDropdownChange}
            />
          ) : null}
          {toolbar?.top}
        </>
      ),
      right: (
        <>
          {toolbar?.right} {/* 保留原有的 right 内容 */}
          {renderExportIcon()} {/* 添加 renderExportIcon 渲染的内容 */}
        </>
      ),
    };
  }, [
    activeKey,
    currentCount,
    dropdownActiveKey,
    exportConfig,
    mySchemeList,
    onDropdownChange,
    onTabChange,
    querySchemeConfig?.type,
    renderExportIcon,
    toolbar,
  ]);

  const getSearchContent = useCallback(
    (visible: boolean) => {
      return (
        <Condition visible={search ? visible : false}>
          <Form
            id={BIZ_TABLE_FORM_ID}
            enableUnsavedWarning={false} // bizTable不需要提示保存功能
            onKeyDown={(e) =>
              handleSearchFormKeyDown(
                e,
                form,
                handleQueryClick,
                BIZ_TABLE_FORM_ID,
              )
            }
            autoFocusField
            labelWidth={78}
            form={form}
            initialValues={initialValues}
            layout={layout}
            style={{
              backgroundColor: token.colorWhite,
              marginBottom: token.marginXS,
              ...propsFormStyle,
            }}
            className={clsx(
              isLayoutVertical ? 'h-full w-full' : 'p-xs',
              formClassName,
            )}
            onFinish={handleFormFinish}
            {...restFormProps}
          >
            <QueryForm
              isInTable
              defaultExpand={defaultExpand}
              isTableFullScreen={isTableFullScreen}
              list={searchColumns}
              layout={layout}
              showExpandAction={isLayoutVertical ? false : undefined}
              proportion={isLayoutVertical ? 1 : formProportion}
              tableId={`${tableId}_search`}
              enableQuerySettings={enableQuerySettings}
              extraNode={querySchemeConfigNode}
              initialValues={initialValues}
              formAnchorPointConfig={{
                enabled: enableFormAnchorPoint,
                collapsed,
              }}
              queryButtonProps={{
                loading: showQueryBtnLoading ? action.tableLoading : false,
              }}
              onQuery={handleQueryClick}
              onReset={handleReset}
            />
          </Form>
        </Condition>
      );
    },
    [
      search,
      handleSearchFormKeyDown,
      form,
      initialValues,
      layout,
      token.colorWhite,
      token.marginXS,
      propsFormStyle,
      isLayoutVertical,
      formClassName,
      handleFormFinish,
      restFormProps,
      defaultExpand,
      isTableFullScreen,
      searchColumns,
      formProportion,
      tableId,
      enableQuerySettings,
      querySchemeConfigNode,
      enableFormAnchorPoint,
      collapsed,
      showQueryBtnLoading,
      action.tableLoading,
      handleQueryClick,
      handleReset,
    ],
  );

  const tableContent = useMemo(() => {
    return (
      <>
        {getSearchContent(!isLayoutVertical)}
        <Flex
          className={wrapperClassName}
          vertical
          flex={1}
          style={{
            backgroundColor: token.colorWhite,
            paddingTop: token.paddingXS,
            paddingBottom: token.paddingXS,
            height: 0,
          }}
        >
          <Condition visible={!!toolbarContent}>
            <ToolbarArea
              toolbar={toolbarContent}
              style={{ paddingBottom: token.paddingXS }}
            />
          </Condition>
          <Flex
            vertical
            flex={1}
            className={twMerge(
              !offAdaptiveHeight && 'h-0',
              showBorder && 'border border-solid border-fill-secondary',
              tableWrapperClassName,
              cx(styles.tableWrapper),
            )}
          >
            <Flex
              flex={1}
              vertical
              className={twMerge(!offAdaptiveHeight && 'h-0')}
            >
              <div className="h-full w-full">
                <Table<DTO>
                  loading={action.tableLoading}
                  dataSource={action.dataSource}
                  rowKey={rowKey}
                  summary={
                    tableSummaryData && showRowIndex
                      ? {
                          summaryData: tableSummaryData,
                          hasRowSelection: !isNil(propsRowSelection)
                            ? Boolean(propsRowSelection)
                            : true,
                        }
                      : undefined
                  }
                  autoScrollY
                  {...table}
                  virtual={virtual}
                  rowSelection={selectionProps.rowSelection}
                  columns={rowEditConfig?.enabled ? editColumns : finalColumns}
                  components={
                    rowEditConfig?.enabled ? editComponents : undefined
                  }
                  onRow={finalOnRow}
                  id={tableId}
                  pagination={false}
                  showBorder={false}
                  sortParams={action?.sortParams}
                  extraScrollY={extraScrollY}
                  onChange={handleTableChange}
                  onTableSort={handleTableSort}
                />
                {/* 浮动展开按钮 */}
                {expandButtonConfig?.isShow ? (
                  <div
                    className={styles.floatButton}
                    onClick={expandButtonConfig.showOnclick}
                  >
                    {expandButtonConfig.text} <RightOutlined />
                  </div>
                ) : null}
              </div>
            </Flex>
            <Condition visible={!!pagination}>
              <PaginationArea
                {...action.pageInfo}
                showBorder={showBorder}
                selectedTotal={selectedTotal}
                total={table?.dataSource?.length ?? action.total}
                showSelectedCount={
                  typeof selectionProps.rowSelection?.showSelectedCount ===
                  'number'
                    ? true
                    : selectionProps.rowSelection?.showSelectedCount
                }
                clearSelectedOnReset={clearSelectedOnReset}
                onChange={handlePaginationChange}
                onShowSizeChange={handlePageSizeChange}
                onReset={handleOnRest}
                totalExtraNode={renderTotalExtraNode?.(
                  selectionProps.selectedData.selectedRows,
                )}
                {...pagination}
              />
            </Condition>
          </Flex>
        </Flex>
      </>
    );
  }, [
    action.dataSource,
    action.pageInfo,
    action?.sortParams,
    action.tableLoading,
    action.total,
    clearSelectedOnReset,
    cx,
    editColumns,
    editComponents,
    expandButtonConfig?.isShow,
    expandButtonConfig?.showOnclick,
    expandButtonConfig?.text,
    extraScrollY,
    finalColumns,
    getSearchContent,
    handleOnRest,
    handlePageSizeChange,
    handlePaginationChange,
    handleTableChange,
    handleTableSort,
    isLayoutVertical,
    offAdaptiveHeight,
    pagination,
    propsRowSelection,
    renderTotalExtraNode,
    rowEditConfig,
    rowKey,
    selectedTotal,
    selectionProps.rowSelection,
    selectionProps.selectedData.selectedRows,
    showBorder,
    showRowIndex,
    styles.floatButton,
    styles.tableWrapper,
    table,
    tableId,
    tableSummaryData,
    tableWrapperClassName,
    token.colorWhite,
    token.paddingXS,
    toolbarContent,
    virtual,
    wrapperClassName,
    finalOnRow,
  ]);

  const renderContent = useCallback(() => {
    if (bottomView) {
      let secondPaneNode = undefined;
      if (React.isValidElement(bottomView)) {
        secondPaneNode = bottomView;
      } else if (
        typeof bottomView === 'object' &&
        'showBottomView' in bottomView &&
        bottomView?.showBottomView
      ) {
        secondPaneNode = bottomView?.bottomViewNode;
      }

      return (
        <CollapsibleSplitter
          splitterProps={{
            ...splitterProps,
            className: cx('biz-table-splitter', splitterProps?.className),
          }}
          cacheId={tableId}
          firstPane={tableContent}
          firstPaneClassName="flex flex-col !overflow-hidden"
          secondPane={
            secondPaneNode ? (
              <div className="h-full w-full">{secondPaneNode}</div>
            ) : undefined
          }
        />
      );
    }

    return tableContent;
  }, [bottomView, cx, splitterProps, tableContent, tableId]);

  const mainContent = useMemo(() => {
    return (
      <div
        className={clsx(className, 'overflow-hidden')}
        id={tableId}
        style={{ height: '100%' }}
        ref={bizTableRef}
      >
        <Flex vertical style={{ height: '100%' }}>
          {ContextMenuDom}
          {renderContent()}
        </Flex>
        {/* 批量查询失败结果弹窗 */}
        <Condition visible={batchQueryFieldsConfig.length > 0}>
          <BatchResultConfirmModal
            ref={batchQueryConfirmModalRef}
            batchQueryFieldsConfig={batchQueryFieldsConfig}
          />
        </Condition>
      </div>
    );
  }, [
    className,
    tableId,
    ContextMenuDom,
    renderContent,
    batchQueryFieldsConfig,
  ]);

  return isLayoutVertical ? (
    <VerticalSplitPane
      config={{
        defaultSize,
        minSize,
        maxSize,
        ...restConfig,
      }}
      leftContext={getSearchContent(true)}
      rightContext={mainContent}
      onCollapsedChange={onCollapsedChange}
    />
  ) : (
    mainContent
  );
};
