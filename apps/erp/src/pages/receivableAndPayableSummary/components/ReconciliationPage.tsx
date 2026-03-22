import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabSearch } from '@/store/system';
import {
  Button,
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  QuestionCircleOutlined,
  Tooltip,
} from '@slt/base-ui';
import {
  bigNumberCalc,
  defaultDateFormat,
  type CommonRecord,
} from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicHasReconciliationUpdate,
  basicReconciliationQuery,
  contrastFailGenBillQuery,
  financeContrastCustomerReceiptCount,
  financeContrastSupplierReceiptCount,
  financeContrastSupplierReconciliationQuery,
  type RequestBasicReconciliationQueryData,
  type ResponseDetailData,
  type ResponseHeaderStatisticsData,
  type ResponseReconciliationData,
  type ResponseReconciliationTotalData,
} from '@slt/services';
import {
  BillBusinessType,
  DEFAULT_AMOUNT,
  getDateTimeRangesMap,
  getSumToKeyByArray,
  zeroNumber,
} from '@slt/utils';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useReconciliationColumns } from '../hooks/useReconciliationColumns';
import { getReconciliationSummary } from '../utils';
import { AddToHistoryReconciliationModal } from './AddToHistoryReconciliationModal';
import { CreateReconciliationBillDropdown } from './CreateReconciliationBillDropdown';
import HeaderStatistics from './HeaderStatistics';
import ShareModal from './ShareModal';
import {
  ReconciliationSettlementStatus,
  ReconciliationStatementStatus,
  type ReconciliationFormValues,
} from '../types';
import { authIdsMap } from '@/constants/authIds';
import { useQueryInitialTips } from '../hooks/useQueryInitialTips';
import { GoTransactionModal, SaveFailedReasonModal } from '@/components/biz';
import { useGoTransactionData } from '../hooks/useGoTransactionData';
import { AlertTop } from './AlertTop';
import dayjs from 'dayjs';

type Props = {
  type: 'client' | 'provider';
};

/** 客户对账、供应商对账 */
export const ReconciliationPage = (props: Props) => {
  const { type } = props;
  const [form] = Form.useForm<ReconciliationFormValues>();

  const tableRef = useRef<BizTableRef<ResponseReconciliationData>>(null);
  const tableData = useRef<ResponseReconciliationData[]>([]);

  const [headerData, setHeaderData] = useState<ResponseHeaderStatisticsData>();
  const [searchData, setSearchData] =
    useState<RequestBasicReconciliationQueryData>(); // 查询参数
  const [unsettledBillNos, setUnsettledBillNos] = useState<string[]>([]); // 未结算收付款单号
  // 生成失败的销售出库单数量
  const [failGenOutBillCount, setFailGenOutBillCount] = useState(0);
  // 生成失败的销售退货单数量
  const [failGenReturnBillCount, setFailGenReturnBillCount] = useState(0);
  const [summaryData, setSummaryData] = useState<CommonRecord>();

  const { tabSearch = {} } = useTabSearch<{
    customerId?: string;
    customerName?: string;
    startTime?: string;
    endTime?: string;
  }>();
  const { customerId = '', customerName, startTime, endTime } = tabSearch;

  const { openTab } = useOpenTab();

  const { mutate: getCustomerReceiptCount } = useMutation(
    financeContrastCustomerReceiptCount,
  );
  const { mutate: getSupplierReceiptCount } = useMutation(
    financeContrastSupplierReceiptCount,
  );
  const { mutate: updateSettlementStatus } = useMutation(
    basicHasReconciliationUpdate,
  );
  const { mutate: mutateContrastFailGenBillQuery } = useMutation(
    contrastFailGenBillQuery,
  );

  const {
    saveFailedReasonModalRef,
    dataInfo,
    handleOpenGoTransactionModal,
    handleGoTransactionConfirm,
  } = useGoTransactionData({ type, tableRef });

  const showAlertTop = useMemo(() => {
    return (
      unsettledBillNos.length || failGenOutBillCount || failGenReturnBillCount
    );
  }, [failGenOutBillCount, failGenReturnBillCount, unsettledBillNos]);

  /** 触发了查询，显示列表顶部的操作按钮；点重置时会隐藏 */
  const showLeftBar = useMemo(() => {
    const { customerIds, startTime, endTime } = searchData ?? {};
    return !!(customerIds && startTime && endTime);
  }, [searchData]);

  const initialValues = useMemo(() => {
    const thisMonth = getDateTimeRangesMap().thisMonth;
    const startTimeValue =
      startTime && endTime ? dayjs(startTime) : thisMonth[0];
    const endTimeValue = startTime && endTime ? dayjs(endTime) : thisMonth[1];

    return {
      customerIds: customerId
        ? { label: customerName, value: customerId }
        : undefined,
      billDateRange: [startTimeValue, endTimeValue],
      startTime: startTimeValue.format(defaultDateFormat.time),
      endTime: endTimeValue.format(defaultDateFormat.time),
      statementStatus: ReconciliationStatementStatus['未生成'],
      settlementStatus: ReconciliationSettlementStatus['未完成'],
    };
  }, [customerId, customerName, endTime, startTime]);

  const {
    searchColumns,
    tableColumns,
    isClient,
    setBusinessTypes,
    setCreateTypeList,
    handleToBillListPage,
  } = useReconciliationColumns({
    tableRef,
    tableData: tableData.current,
    customerId,
    type,
  });

  const { containOpening, setContainOpening, beforeTriggerQuery } =
    useQueryInitialTips({ form, isClient });

  /** 请求前参数处理 */
  const handleBeforeSearchData = useCallback(
    (data: ReconciliationFormValues) => {
      const { customerIds, bizUserIds, sourceTypes, ...restData } = data;
      // NOTE: 请求前，需要将customerIds转为数组
      const newDate: RequestBasicReconciliationQueryData = { ...restData };
      if (customerIds) {
        newDate.customerIds = [customerIds.value];
      }
      if (bizUserIds) {
        newDate.bizUserIds = [bizUserIds];
      }
      if (sourceTypes) {
        newDate.sourceTypes = [sourceTypes];
      }
      return newDate;
    },
    [],
  );

  /** 查询对账客户/供应商未对账完成的期初单数量 */
  // const handleGetOpeningCount = useCallback(async () => {
  //   const { customerIds } = form.getFieldsValue();
  //   const value = Array.isArray(customerIds) ? customerIds[0] : customerIds;
  //   const request = isClient
  //     ? getCustomerOpeningCount
  //     : getSupplierOpeningCount;
  //   const res = await request({ customerIds: [value] });
  //   if (res.success && res.data) {
  //     return res.data;
  //   }
  //   return 0;
  // }, [getCustomerOpeningCount, getSupplierOpeningCount, form, isClient]);

  /** 重置 */
  const handleReset = useCallback(() => {
    !customerId && setHeaderData(void 0);
    setBusinessTypes([]);
    setCreateTypeList([]);
    setUnsettledBillNos([]);
    setContainOpening(0);
  }, [customerId, setBusinessTypes, setContainOpening, setCreateTypeList]);

  /** 导出参数 */
  const getExportParams = useCallback(() => {
    const params = {
      queryCondition: {
        customerIds: customerId ? [customerId] : undefined,
        ...handleBeforeSearchData(form.getFieldsValue(true)),
      },
    };
    return params;
  }, [customerId, form, handleBeforeSearchData]);

  /** 获取未按单结算的收款单/付款单的数量 */
  const handleGetUnsettledBillCount = useCallback(async () => {
    const request = isClient
      ? getCustomerReceiptCount
      : getSupplierReceiptCount;
    const res = await request();
    if (res.success && res.data) {
      const { billNoList = [] } = res.data;
      setUnsettledBillNos(billNoList);
    }
  }, [getCustomerReceiptCount, getSupplierReceiptCount, isClient]);

  /** 获取生成失败的销售出库单和销售退货单 */
  const handleGetFailBillCount = useCallback(async () => {
    const res = await mutateContrastFailGenBillQuery();
    if (res.success && res.data) {
      const { outCount = zeroNumber, returnCount = zeroNumber } = res.data;

      setFailGenOutBillCount(outCount);
      setFailGenReturnBillCount(returnCount);
    }
  }, [mutateContrastFailGenBillQuery]);

  /** 跳转新增调账单页 */
  const handleToAddPage = useCallback(() => {
    const { customerIds } = form.getFieldsValue();
    openTab(routerMap.adjustmentBillAdd.route, {
      tabSearch: {
        customer: customerIds,
        businessType: isClient
          ? BillBusinessType['应收调账']
          : BillBusinessType['应付调账'],
      },
    });
  }, [form, isClient, openTab]);

  /** 点击标记对账完成 */
  const handleMarkReconciliationFinished = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (!selectedRows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const hasInvalidStatusBill = selectedRows.some(
      (item) => item.settlementStatus === ReconciliationSettlementStatus.已完成,
    );
    if (hasInvalidStatusBill) {
      msgInfo('仅支持操作对账状态=未完成的单据，请重新选择');
      return;
    }

    const validRows = selectedRows.filter((r) => !r.settlementStatus);
    if (!validRows.length) {
      return;
    }

    Modal.confirm({
      title: '提示',
      content: '是否确认将当前勾选单据的对账状态标记为已完成',
      okText: '确认',
      onOk: () => {
        return new Promise((resolve, reject) => {
          const params = {
            ids: validRows.map((r) => r.id),
            status: 1, // 1-标记对账完成
          };
          updateSettlementStatus(params)
            .then((res) => {
              if (res.success) {
                msgSuccess('标记成功');
                tableRef.current?.reload();
                resolve(true);
              } else {
                reject(new Error());
              }
            })
            .catch(() => {});
        });
      },
    });
  }, [updateSettlementStatus]);

  return (
    <Flex className="h-full w-full" vertical>
      {showAlertTop ? (
        <AlertTop
          isClient={isClient}
          unsettledBillNos={unsettledBillNos}
          failGenOutBillCount={failGenOutBillCount}
          failGenReturnBillCount={failGenReturnBillCount}
          handleToBillListPage={handleToBillListPage}
        />
      ) : null}
      <Flex className="h-0 flex-1">
        <BizTable
          exportConfig={{
            businessType: isClient
              ? ExportBusinessType['客户对账导出']
              : ExportBusinessType['供应商对账导出'],
            authId: `${isClient ? '2197' : '2198'}`,
            getParams: getExportParams,
          }}
          search={{
            initialValues,
            searchColumns,
            form,
            labelWidth: 90,
            defaultExpand: true,
            beforeTriggerQuery: (cb) => {
              void beforeTriggerQuery(cb);
            },
            onReset: handleReset,
          }}
          manualRequest={customerId ? false : true}
          requestConfig={{
            api: {
              url: isClient
                ? basicReconciliationQuery().url
                : financeContrastSupplierReconciliationQuery().url,
            },
            beforeData: {
              beforeSearchData: (data) => {
                void handleGetUnsettledBillCount();
                void handleGetFailBillCount();
                const newData = handleBeforeSearchData(data);
                setSearchData(newData);
                return newData;
              },
              beforeListData: (data, pageVO, allData) => {
                const {
                  billCount = '0',
                  receivableAmount = DEFAULT_AMOUNT,
                  receivedAmount = DEFAULT_AMOUNT,
                  arrearsAmount = DEFAULT_AMOUNT,
                  // 此前应收/付
                  beforeArrearsAmount = DEFAULT_AMOUNT,
                  // 此前预收/付
                  beforeAdvanceAmount = DEFAULT_AMOUNT,
                  // 前一页应收/付余额
                  beforePagesArrearsAmount = DEFAULT_AMOUNT,
                } = allData as unknown as ResponseReconciliationTotalData;
                const tableSummaryData = getReconciliationSummary(
                  allData as unknown as ResponseReconciliationTotalData,
                );
                setHeaderData({
                  billCount,
                  receivableAmount,
                  receivedAmount,
                  arrearsAmount,
                  beforeArrearsAmount,
                  beforeAdvanceAmount,
                } as ResponseHeaderStatisticsData);
                setSummaryData(tableSummaryData);
                if (data.length > 0) {
                  const initValue = bigNumberCalc(
                    `${beforeArrearsAmount} + ${beforePagesArrearsAmount}`,
                  );
                  const newData = getSumToKeyByArray(
                    initValue,
                    data,
                    'balanceReceivable',
                    ['arrearsAmount'],
                  ) as ResponseDetailData[];
                  tableData.current = newData;
                  return newData;
                }
                return data;
              },
            },
          }}
          toolbar={{
            left: showLeftBar ? (
              <Flex gap={12}>
                <CreateReconciliationBillDropdown
                  type={type}
                  tableRef={tableRef}
                  tableDataRef={tableData}
                  searchData={searchData}
                  existInitialOrder={!!containOpening}
                />
                <ShareModal
                  tableData={tableData}
                  searchData={searchData}
                  type={type}
                />
                <Button
                  authId={authIdsMap.adjustmentBill.add}
                  onClick={handleToAddPage}
                >
                  调账
                </Button>
                <GoTransactionModal
                  type={isClient ? 1 : 2}
                  dataInfo={dataInfo}
                  handleOpen={handleOpenGoTransactionModal}
                  handleConfirm={handleGoTransactionConfirm}
                  buttonProps={{
                    authId: isClient ? '799' : '925',
                  }}
                />
                <Button
                  authId={isClient ? '2304' : '2305'}
                  onClick={handleMarkReconciliationFinished}
                >
                  标记对账完成
                  <Tooltip title="适用于单据不需要生成对账单，可以直接标记对账完成的场景">
                    <QuestionCircleOutlined />
                  </Tooltip>
                </Button>
                <AddToHistoryReconciliationModal
                  searchData={searchData}
                  type={type}
                  tableRef={tableRef}
                />
              </Flex>
            ) : null,
            right:
              searchData && headerData ? (
                <HeaderStatistics headerData={headerData} type={type} />
              ) : null,
          }}
          summaryData={summaryData}
          table={{
            tableRef,
            virtual: true,
            id: 'clientReconciliation',
            rowKey: 'id',
            columns: tableColumns,
            rowSelection: {
              type: 'checkbox',
            },
            wrapperClassName: 'px-sm',
          }}
        />
      </Flex>
      <SaveFailedReasonModal
        ref={saveFailedReasonModalRef}
        defaultShowTips={false}
      />
    </Flex>
  );
};
