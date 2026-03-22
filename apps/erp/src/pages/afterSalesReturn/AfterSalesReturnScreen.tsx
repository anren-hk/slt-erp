import { useCallback, useMemo, useRef } from 'react';

import {
  Button,
  ColumnWidth,
  EditableTable,
  ExportSvg,
  Flex,
  // getLayoutConfigById,
  InfoCircleOutlined,
  Modal,
  msgWarn,
  Space,
  Tooltip,
  Typography,
  useDesignToken,
  // useLayoutChange,
  VerticalSplitPane,
  // type PaginationProps,
} from '@slt/base-ui';

import AddReturnRegistration from './components/AddReturnRegistration/AddReturnRegistration';

import { QueryForm } from './queryForm/QueryForm';
import { AfterSalesReturnContextProvider } from './context/PageContext';

import { twMerge } from 'tailwind-merge';
import { createStyles } from 'antd-style';
import { useAfterSalesReturn } from './useAfterSalesReturn';
import {
  ExportBusinessType,
  getExportColumnsParams,
  PaginationArea,
  ToolbarArea,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { bossTaskExport } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { isEmpty, isNil } from 'lodash-es';

// const TABLE_ID = 'AfterSalesReturnScreen';

const useStyles = createStyles(({ token, css }) => ({
  tableWrapper: css`
    .ant-table-wrapper {
      .ant-spin-container {
        .ant-table {
          .ant-table-container {
            .ant-table-tbody-virtual {
              .ant-table-selection-column {
                justify-content: center;
              }
            }
          }
        }
      }
    }
  `,
}));

const AfterSalesReturnScreen = () => {
  const token = useDesignToken();
  const { openTab } = useOpenTab();
  const { mutate: exportList } = useMutation(bossTaskExport);
  const {
    columns,
    form,
    setSelectedKeys,
    selectedKeys,
    setCurrentPage,
    setPageSize,
    handleQuery,
    handleReset,
    logisticsListData,
    userListData,
    tableData,
    tableTotal,
    tableLoading,
    handleBatchMatch,
    logisticsListFormReload,
    deleteMutate,
    currentPage,
    // pageSize,
  } = useAfterSalesReturn();

  const bizTableRef = useRef<HTMLDivElement>(null);

  const { styles, cx } = useStyles();

  // const { pageSize: cachePageSize } = getLayoutConfigById(TABLE_ID);

  const handleExport = useCallback(async () => {
    const excludeKeys = ['timeType'];
    const queryParams = form.getFieldsValue();
    const hasQueryParams = Object.keys(queryParams).some((key) => {
      const value = queryParams?.[key as keyof typeof queryParams];
      return (
        !excludeKeys.includes(key) &&
        !isNil(value) &&
        value !== '' &&
        !isEmpty(value)
      );
    });
    const column = columns.filter((item) => item.title !== '序号');
    if (!selectedKeys?.length && !hasQueryParams) {
      msgWarn('请先输入查询条件或勾选需要导出的数据');
    } else if (selectedKeys?.length) {
      const values = {
        idList: selectedKeys,
        pageSize: 2000,
        page: currentPage,
      };

      const params = {
        templateId: ExportBusinessType.售后退货登记导出,
        fileName: '售后退货登记导出',
        queryCondition: {
          ...values,
        },

        ...getExportColumnsParams({
          tableId: 'afterSalesReturn',
          columns: column,
        }),
      };
      const res = await exportList(params);
      if (res.success) {
        openTab(routerMap.exportResult.route, {
          search: { businessType: ExportBusinessType.售后退货登记导出 },
        });
      }
    } else if (hasQueryParams) {
      if (tableData?.length) {
        Modal.confirm({
          title: `导出`,
          content: (
            <>
              <div>您没有选中任何数据，将导出所有符合当前查询条件的数据！</div>
              <div className="text-description">
                请尽可能设置精确的查询条件以节约导出时间。
              </div>
            </>
          ),
          okText: '确定导出',
          onOk: async () => {
            const formValues = {
              ...queryParams,
              pageSize: 2000,
              page: currentPage,
            };
            if (isEmpty(formValues.receiptStatusList)) {
              delete formValues.receiptStatusList;
            } else {
              formValues.receiptStatusList = [formValues.receiptStatusList];
            }

            const params = {
              templateId: ExportBusinessType.售后退货登记导出,
              fileName: '售后退货登记导出',
              queryCondition: {
                ...formValues,
              },
              ...getExportColumnsParams({
                tableId: 'afterSalesReturn',
                columns: column,
              }),
            };
            const res = await exportList(params);
            if (res.success) {
              openTab(routerMap.exportResult.route, {
                search: { businessType: ExportBusinessType.售后退货登记导出 },
              });
            }
          },
        });
      } else {
        msgWarn('列表数据为空，导出失败');
      }
    }
  }, [
    columns,
    currentPage,
    exportList,
    form,
    openTab,
    selectedKeys,
    tableData?.length,
  ]);

  // const { onPageSizeChange, onSaveLayoutConfig } = useLayoutChange(TABLE_ID);

  // 暂时注释
  // const handlePageSizeChange: PaginationProps['onShowSizeChange'] = useCallback(
  //   (_: number, size: number) => {
  //     onPageSizeChange(size);
  //     onSaveLayoutConfig();
  //   },
  //   [onPageSizeChange, onSaveLayoutConfig],
  // );

  const rightContext = useMemo(() => {
    return (
      <div ref={bizTableRef} className="h-full">
        <Flex className="h-full" vertical>
          <Flex
            className=""
            vertical
            flex={1}
            style={{
              backgroundColor: token.colorWhite,
              paddingTop: token.paddingXS,
              paddingBottom: token.paddingXS,
              height: '100%',
            }}
          >
            <ToolbarArea
              toolbar={{
                left: (
                  <Flex
                    className="ml-[10px] mr-[10px] w-full"
                    justify="space-between"
                    align="center"
                  >
                    <Flex>
                      <Space>
                        <AddReturnRegistration>
                          {(onClick) => {
                            return (
                              <Button
                                authId="2203"
                                type="primary"
                                onClick={() => onClick()}
                              >
                                新增退件登记
                              </Button>
                            );
                          }}
                        </AddReturnRegistration>
                        <Button authId="2204" onClick={handleBatchMatch}>
                          匹配售后单
                          <Tooltip
                            title="以退件登记页面的物流单号匹配售后单退货物流单号，匹配成功的更新退件登记页面包裹的收货状态(只能匹配近30天登记的单号)"
                            overlayClassName="whitespace-pre-line !max-w-[340px]"
                          >
                            <InfoCircleOutlined />
                          </Tooltip>
                        </Button>
                      </Space>
                    </Flex>

                    <Flex>
                      <Typography.Link
                        authId="2205"
                        className="text-primary"
                        onClick={handleExport}
                      >
                        <ExportSvg size={16} />
                      </Typography.Link>
                    </Flex>
                  </Flex>
                ),
                right: <></>,
              }}
              style={{ paddingBottom: token.paddingXS }}
            />
            <Flex
              vertical
              flex={1}
              className={twMerge(cx(styles.tableWrapper))}
            >
              <Flex flex={1} vertical>
                <EditableTable
                  className="h-full"
                  loading={tableLoading}
                  columnsSetting
                  resizableHeader
                  id="AfterSalesReturnScreen"
                  rowKey="id"
                  tableId="afterSalesReturn"
                  pagination={false}
                  columns={columns}
                  dataSource={tableData}
                  rowSelection={{
                    fixed: true,
                    type: 'checkbox',
                    columnWidth: ColumnWidth.Checkbox,
                    selectedRowKeys: selectedKeys,
                    onChange: (selectedRowKeys) => {
                      setSelectedKeys(selectedRowKeys as string[]);
                    },
                  }}
                />
              </Flex>
              <PaginationArea
                showBorder
                // pageSize={cachePageSize ?? pageSize}
                selectedTotal={selectedKeys.length}
                total={tableTotal}
                showSelectedCount
                onChange={(current: number, pageSize: number) => {
                  setCurrentPage(current);
                  setPageSize(pageSize);
                }}
                // onShowSizeChange={handlePageSizeChange}
              />
            </Flex>
          </Flex>
        </Flex>
      </div>
    );
  }, [
    token.colorWhite,
    token.paddingXS,
    handleBatchMatch,
    handleExport,
    cx,
    styles.tableWrapper,
    tableLoading,
    columns,
    tableData,
    selectedKeys,
    tableTotal,
    setSelectedKeys,
    setCurrentPage,
    setPageSize,
  ]);

  return (
    <AfterSalesReturnContextProvider
      value={{
        handleQuery,
        handleReset,
        form,
        logisticsListData,
        logisticsListFormReload,
        userListData,
        deleteMutate,
      }}
    >
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <VerticalSplitPane
          config={{
            defaultSize: 280,
            minSize: 280,
            maxSize: 280,
          }}
          leftContext={<QueryForm />}
          rightContext={rightContext}
        />
      </Flex>
    </AfterSalesReturnContextProvider>
  );
};

export default AfterSalesReturnScreen;
