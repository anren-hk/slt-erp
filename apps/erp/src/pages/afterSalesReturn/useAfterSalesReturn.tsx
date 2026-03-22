import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cloneDeep } from 'lodash-es';
import {
  Flex,
  Form,
  FormOutlined,
  msgSuccess,
  msgWarn,
  TableOperationGroup,
  Typography,
  type EditableTableRef,
  type TableColumnType,
} from '@slt/base-ui';
import {
  OperationLogModal,
  TableDeleteConfirm,
  type BizTableRef,
} from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  iacUserSelectInputMore,
  omsAfterSaleReturnRegistrationBatchDel,
  omsAfterSaleReturnRegistrationBatchMatch,
  omsAfterSaleReturnRegistrationBatchUpdateRemark,
  omsAfterSaleReturnRegistrationListPage,
  omsAfterSaleReturnRegistrationLogisticsList,
  type MallOrderListPageResult,
} from '@slt/services';

import { useMutation, useQuery } from '@slt/net-query';

import { routerMap } from '@/router/routerMap';

import { SystemLogType } from '@slt/utils';
import { net } from '@slt/net';
import dayjs from 'dayjs';
import { OrderDetails } from '../afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';

const getTimeRange = (timeType: string, timeValue: any[]) => {
  if (!timeValue) {
    return {};
  }

  const prefix = timeType === 'createTime' ? 'registration' : 'update';
  const [start, end] = timeValue;
  let params = {};

  if (start) {
    params = {
      ...params,
      [`${prefix}StartDate`]: dayjs(start).format('YYYY-MM-DD HH:mm:ss'),
    };
  }
  if (end) {
    params = {
      ...params,
      [`${prefix}EndDate`]: dayjs(end).format('YYYY-MM-DD HH:mm:ss'),
    };
  }
  return params;
};

export const useAfterSalesReturn = () => {
  const [selectedRow, setSelectedRow] = useState<MallOrderListPageResult>();

  const [queryParams, setQueryParams] = useState<any>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  const [tableData, setTableData] = useState([]);

  const [tableTotal, setTableTotal] = useState(0);

  const [tableLoading, setTableLoading] = useState(true);

  const { data: logisticsListData, reload: logisticsListFormReload } = useQuery(
    omsAfterSaleReturnRegistrationLogisticsList({ logisticsName: '' }),
  );

  const { data: userListData } = useQuery(
    iacUserSelectInputMore({ currentPage: 1, pageSize: 300, searchKey: '' }),
  );

  const [form] = Form.useForm<any>();

  const tableRef = useRef<BizTableRef<EditableTableRef>>(null);
  const { mutate: deleteMutate } = useMutation(
    omsAfterSaleReturnRegistrationBatchDel,
  );

  const getQueryFormValues = useCallback(() => {
    const values = form.getFieldsValue();

    setQueryParams({ ...values });
  }, [form, setQueryParams]);

  /**查询 */
  const handleQuery = useCallback(() => {
    getQueryFormValues();
  }, [getQueryFormValues]);

  useEffect(() => {
    getQueryFormValues();
  }, [getQueryFormValues]);

  useEffect(() => {
    if (queryParams) {
      setTableLoading(true);
      const params = cloneDeep(queryParams);
      const { receiptStatusList, timeType, timeValue } = params;
      if (receiptStatusList) {
        params.receiptStatusList = [receiptStatusList];
      } else {
        delete params.receiptStatusList;
      }

      const timeObj = getTimeRange(timeType, timeValue);

      delete params.timeType;
      delete params.timeValue;

      net
        .fetch(
          omsAfterSaleReturnRegistrationListPage({
            ...params,
            ...timeObj,
            page: currentPage,
            pageSize,
            returnLogisticsNoListVagueType: 0,
          }),
        )
        .then(({ data }) => {
          if (data) {
            const { list, total } = data;
            setTableData(list);
            setTableTotal(total);
          }
        })
        .finally(() => setTableLoading(false));
    }
  }, [queryParams, currentPage, pageSize]);

  /**重置 */
  const handleReset = useCallback(() => {
    form.resetFields();
    getQueryFormValues();
    tableRef?.current?.reset();
  }, [form, getQueryFormValues]);

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, []);

  const onRowClick = useCallback((record: MallOrderListPageResult) => {
    setSelectedRow({
      ...record,
    });
  }, []);

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(() => {
    if (selectedKeys?.length) {
      return selectedKeys;
    } else {
      msgWarn('请先勾选数据');
      return false;
    }
  }, [selectedKeys]);
  /**匹配售后单 */
  const handleBatchMatch = useCallback(() => {
    const selectedKeys = getCheckedRows();
    if (selectedKeys) {
      net
        .fetch(
          omsAfterSaleReturnRegistrationBatchMatch({
            ids: selectedKeys.join(','),
          }),
        )
        .then(({ success }) => {
          if (success) {
            msgSuccess('匹配成功');
          }
        });
    }
  }, [getCheckedRows]);

  const columns: Array<TableColumnType<CommonRecord>> = useMemo(() => {
    return [
      {
        title: '序号',
        key: 'rowIndex',
        editable: false,
        render: (record: any, index: number | undefined) => {
          const realIndex =
            (currentPage ? (currentPage - 1) * pageSize : 0) + (index ?? 0);
          return <Flex justify="center">{realIndex + 1}</Flex>;
        },
        width: 60,
      },
      {
        title: '物流公司',
        key: 'returnLogisticsName',
        editable: false,
      },
      {
        title: '物流单号',
        key: 'returnLogisticsNo',
        editable: false,
      },
      {
        title: '备注',
        key: 'remark',
        titleRender: (text) => {
          return (
            <Flex className="w-full" justify="space-between" align="center">
              {text}
              <FormOutlined />
            </Flex>
          );
        },
        fieldProps: {
          min: 0,
          max: 10000,
        },
        fieldPropsWithRecord: (record) => {
          return {
            onBlur: (e) => {
              const newValue = e.target.value;
              // 如果新值等于原值，不调用接口
              if (newValue === record.remark) {
                return;
              }

              if (e.target.value) {
                net
                  .fetch(
                    omsAfterSaleReturnRegistrationBatchUpdateRemark({
                      idList: [record?.id],
                      remark: e.target.value,
                    }),
                  )
                  .then(({ code }) => {
                    if (code === 200) {
                      handleQuery();
                      msgSuccess('保存成功');
                    }
                  });
              }
            },
          };
        },
      },
      {
        title: '内部售后单号',
        key: 'afterSaleOrderId',
        dataIndex: 'afterSaleOrderId',
        editable: false,
        width: 150,

        render: (record) => {
          if (record?.afterSaleOrderId) {
            return (
              <Typography.Text className="!mb-0 block">
                <OrderDetails
                  text={record?.afterSaleOrderId}
                  saleOrderId={record?.afterSaleOrderId}
                  isView
                />
              </Typography.Text>
            );
          }
          return '-';
        },
      },
      {
        title: '登记人',
        key: 'createUserName',
        editable: false,
      },
      {
        width: 'time',
        title: '登记时间',
        key: 'gmtCreate',
        editable: false,
      },
      {
        width: 'time',
        title: '更新时间',
        key: 'gmtModified',
        editable: false,
      },
      {
        title: '收货状态',
        key: 'receiptStatusName',
        editable: false,
        // render: (text, record) => {
        //   if (record?.receiptStatus == 0) {
        //     return '未收货';
        //   } else if (record?.receiptStatus == 1) {
        //     return '已收货';
        //   } else {
        //     return '-';
        //   }
        // },
      },
      {
        title: '收货人',
        key: 'confirmReceiptUserName',
        editable: false,
      },
      {
        width: 'time',
        title: '收货时间',
        key: 'confirmReceiptTime',
        editable: false,
      },
      {
        title: '操作',
        key: 'action',
        fixed: 'right',
        dataIndex: 'action',
        render: (record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  key: 'delete',
                  label: (
                    <TableDeleteConfirm
                      batchResult={false}
                      onConfirm={() => {
                        return deleteMutate({ ids: record?.id });
                      }}
                      reload={() => {
                        const isLastItemOfLastPage =
                          currentPage > 1 &&
                          tableData.length === 1 &&
                          (currentPage - 1) * pageSize + tableData.length >=
                            tableTotal;

                        if (isLastItemOfLastPage) {
                          setCurrentPage(currentPage - 1);
                        } else {
                          handleQuery();
                        }
                      }}
                    />
                  ),
                  authId: '2242',
                  show: true,
                },
                {
                  label: (
                    <OperationLogModal
                      id={record?.id}
                      operateModule={routerMap.afterSalesReturn.name}
                      searchSource={SystemLogType.ERP}
                      tableId="1742376226777"
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [
    currentPage,
    deleteMutate,
    handleQuery,
    pageSize,
    tableData.length,
    tableTotal,
  ]);

  return {
    columns,
    form,
    tableRef,
    queryParams,
    selectedRow,

    onReload,
    handleQuery,
    handleReset,

    onRowClick,
    getCheckedRows,

    setCurrentPage,
    currentPage,
    setPageSize,
    pageSize,
    selectedKeys,
    setSelectedKeys,
    logisticsListData,
    logisticsListFormReload,
    userListData,
    tableData,
    tableTotal,
    tableLoading,
    handleBatchMatch,
    deleteMutate,
  };
};
