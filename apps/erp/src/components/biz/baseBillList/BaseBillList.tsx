import { useTabRefresh } from '@/hooks/useTabRefresh';
import {
  Button,
  CustomTabs,
  Empty,
  Flex,
  Form,
  msgError,
  msgSuccess,
  msgWarn,
  Space,
  Typography,
  type IUploadFile,
  type TableColumnType,
  type TabsProps,
} from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  getOperateLogTabItem,
  ImportBusinessType,
  ImportButton,
  importTemplateUrl,
  type BizTableColumnType,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  expenseAndOtherIncomeBillImportExpense,
  financeExpenseAndOtherIncomeBillBatchDel,
  financeExpenseAndOtherIncomeBillList,
  financeExpenseAndOtherIncomeBillStatisticsAmount,
  financeReceiveAndPaymentBillBatchDelete,
  financeReceiveAndPaymentBillQueryOrderList,
  financeReceiveAndPaymentBillStatisticsAmount,
  stockExpenseAndOtherIncomeBillList,
  type FinanceAdvanceFinanceBillListParams,
  type FinanceBillDTO,
} from '@slt/services';
import {
  BillTypeEnum,
  FinanceBillStatusType,
  getDateTimeRangesMap,
  SystemLogType,
  TaskManagementType,
  windowOpen,
  type RawValue,
} from '@slt/utils';
import {
  useCallback,
  useMemo,
  useState,
  useEffect,
  type RefObject,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStyles } from './BaseBillList.styles';
import { BillDetail } from './components/billDetail/BillDetail';

import { useColumns, type BaseBillType } from './hooks/useColumns';
import clsx from 'clsx';
import { useActions, useTabSearch } from '@/store/system';
import ModifyExpirationTimeModal from '../modifyExpirationTimeModal/ModifyExpirationTimeModal';
import { ReceiptDetail } from './components/bottomView';
import { routerMap } from '@/router/routerMap';
import { ShareInfoDetail } from './components/bottomView/shareInfoDetail/ShareInfoDetail';
import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { net } from '@slt/net';
import { SettlementDetailTypeEnum } from '@/pages/receivedAndPayBillDetail/types';
import { ReceiptDetailByCondition } from './components/bottomView/receiptDetailByCondition/ReceiptDetailByCondition';
import { useAsyncPolling } from '@/hooks/useCreatePolling';

type Props = {
  tableRef: RefObject<BizTableRef<FinanceBillDTO>>;
  type: BaseBillType;
  operateModule: string;
  tableColumns: BizTableColumnType<FinanceBillDTO>[];
  searchColumns: QueryFormListItem[];
  authIdObj?: Record<string, string>;
  toDetailPage: (id: string) => void;
  toAddPage: () => void;
  /** 跳转按单结算页 */
  toSettlePage?: (id: string) => void;
};

enum TabKeyType {
  '明细' = '1',
  '结算明细' = '2',
  '分摊明细' = '3',
}

const taskCodeMap = {
  [BillTypeEnum.付款单]: TaskManagementType.付款单删除,
  [BillTypeEnum.收款单]: TaskManagementType.收款单删除,
  [BillTypeEnum.费用单]: TaskManagementType.费用单删除,
};

type FormBaseBillListType = FinanceAdvanceFinanceBillListParams;

export const BaseBillList = (props: Props) => {
  const {
    tableRef,
    type,
    operateModule,
    authIdObj,
    tableColumns,
    searchColumns,
    toDetailPage,
    toAddPage,
    toSettlePage,
  } = props;
  const { openTab } = useOpenTab();

  const route =
    type === BillTypeEnum['付款单']
      ? routerMap.payBillList.route
      : routerMap.receivedBill.route;

  // 强制更新
  const [refresh, setRefresh] = useState(false);
  const [tabSearchSettleBillNoId, setTabSearchSettleBillNoId] =
    useState<string>();
  const [selectedRows, setSelectedRows] = useState<FinanceBillDTO[]>([]);
  const [clickedRow, setClickedRow] = useState<FinanceBillDTO>();

  const { styles } = useStyles();
  const [form] = Form.useForm<FormBaseBillListType>();
  const { startPolling } = useActions();
  const { handleCreatePolling } = useAsyncPolling();

  const { tabSearch, clear } = useTabSearch<{
    billDateTime: string[];
    billNoList: string[];
    settleBillNo: string;
    businessBillNoList?: string[];
    synergyStatusList?: string[];
    labelValue?: string;
    /** 该参数保证列表只会使用tabSearch的参数请求 */
    onlyTabSearch?: boolean;
  }>();

  const {
    billDateTime: tabSearchBillDateTime,
    billNoList: tabSearchBillNoList,
    settleBillNo: tabSearchSettleBillNo,
  } = tabSearch || {};

  const [searchParams] = useSearchParams();
  const searchBillNo = searchParams.get('billNo');

  const [tabActiveKey, setTabActiveKey] = useState<string>(
    tabSearchSettleBillNo ? TabKeyType['结算明细'] : TabKeyType['明细'],
  );

  const isBatchQueryBillNo = useMemo(
    () => [BillTypeEnum.付款单, BillTypeEnum.收款单].includes(type),
    [type],
  );
  const initialBillNoList: string[] | undefined = useMemo(() => {
    if (tabSearchBillNoList?.length) {
      return tabSearchBillNoList;
    } else if (isBatchQueryBillNo && searchBillNo) {
      // 付款单、收款单单据编号改为批量查询
      return [searchBillNo];
    }
  }, [tabSearchBillNoList, searchBillNo, isBatchQueryBillNo]);
  const thisWeek = getDateTimeRangesMap().thisWeek;
  const [tabSearchStartTime, tabSearchEndTime] = tabSearchBillDateTime || [];
  const initialValues = useCallback(() => {
    // NOTE：在外面解构会导致参数一样的tabSearch跳转无响应
    const { onlyTabSearch, ...restTabSearch } = tabSearch || {};
    const {
      billDateTime: tabSearchBillDateTime,
      businessBillNoList,
      synergyStatusList,
      labelValue,
    } = restTabSearch;
    if (onlyTabSearch) {
      const undefinedFormValues = {
        billDateTime: undefined,
        billDateTimeStart: undefined,
        billDateTimeEnd: undefined,
        clientTableSelect: undefined,
        customerIdList: undefined,
        billNoList: undefined,
        businessBillNoList: undefined,
        businessDetailSource: undefined,
        businessDetailSettlementType: undefined,
        salesManIdList: undefined,
        synergyStatusList: undefined,
        billStatusList: undefined,
        createTypeList: undefined,
        remark: undefined,
      };

      form.setFieldsValue({ ...undefinedFormValues, ...restTabSearch });
      // NOTE:tabSearch改变重新请求
      tableRef?.current?.reload();
      clear();
      return;
    }

    let values: CommonRecord = {};
    if (tabSearch?.billDateTime && tabSearchBillDateTime?.length === 0) {
      values = {
        billDateTime: undefined,
        billDateTimeStart: undefined,
        billDateTimeEnd: undefined,
      };
    }

    if (tabSearchSettleBillNo) {
      setTabSearchSettleBillNoId(tabSearchSettleBillNo);
    } else {
      setTabSearchSettleBillNoId(undefined);
    }

    if (!isBatchQueryBillNo && searchBillNo) {
      values.labelValue = searchBillNo;
    }
    if (isBatchQueryBillNo && initialBillNoList?.length) {
      values.billNoList = initialBillNoList;
    } else {
      values.billNoList = undefined;
    }
    if (businessBillNoList?.length) {
      values.businessBillNoList = businessBillNoList;
    } else {
      values.businessBillNoList = undefined;
    }
    if (synergyStatusList?.length) {
      values.synergyStatusList = synergyStatusList;
    } else {
      values.synergyStatusList = undefined;
    }
    if (labelValue) {
      values.labelValue = labelValue;
    }

    form.setFieldsValue(values);
    // NOTE:tabSearch改变重新请求
    tableRef?.current?.reload();
    clear();
  }, [
    tabSearch,
    tabSearchSettleBillNo,
    isBatchQueryBillNo,
    searchBillNo,
    initialBillNoList,
    form,
    tableRef,
    clear,
  ]);
  /***
   * 期望1: 如果有tabsearch就用tabSearch，使用完清空；
   * 期望2: 单据日期如果tabsearch传递为空则是空
   *
   */
  useEffect(() => {
    if (tabSearch) {
      initialValues();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabSearch]);

  const onDeleteSuccess = useCallback(
    (data?: { taskId?: string } | boolean) => {
      setSelectedRows([]);
      if (type === BillTypeEnum.其他收入单) {
        return;
      }

      /** 单据删除操作对应的taskType */
      const taskCode = taskCodeMap[type];
      if (typeof data === 'object' && data?.taskId && taskCode) {
        // 只有收款单、付款单、费用单删除才可能有异步任务
        void handleCreatePolling({
          taskId: data?.taskId,
          isOpenStart: true,
          taskCode,
        });
      }
    },
    [handleCreatePolling, type],
  );

  const { columns } = useColumns({
    tableRef,
    type,
    authIdObj,
    tableColumns,
    onDeleteSuccess,
    toDetailPage,
    toSettlePage,
  });

  const billStatisticsAmountRequest = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return financeReceiveAndPaymentBillStatisticsAmount;
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return financeExpenseAndOtherIncomeBillStatisticsAmount;
      default:
        return null;
    }
  }, [type]);

  const { mutate: getBillStatisticsAmount, data: billStatisticsAmount } =
    useMutation(billStatisticsAmountRequest);

  const { mutate: receivedAndPaymentBatchDel } = useMutation(
    financeReceiveAndPaymentBillBatchDelete,
  );

  const { mutate: expenseAndOtherIncomeBatchDel } = useMutation(
    financeExpenseAndOtherIncomeBillBatchDel,
  );

  const mutateBatchDelete = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return receivedAndPaymentBatchDel;
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return expenseAndOtherIncomeBatchDel;
    }
  }, [expenseAndOtherIncomeBatchDel, receivedAndPaymentBatchDel, type]);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const totalAmount = useMemo(() => {
    return billStatisticsAmount?.data?.totalAmount;
  }, [billStatisticsAmount?.data?.totalAmount]);

  const totalAllocatedAmount = useMemo(() => {
    return billStatisticsAmount?.data?.allocatedAmount;
  }, [billStatisticsAmount?.data?.allocatedAmount]);

  const totalWaitAllocatedAmount = useMemo(() => {
    return billStatisticsAmount?.data?.waitAllocatedAmount;
  }, [billStatisticsAmount?.data?.waitAllocatedAmount]);

  const getExportBusinessType = useCallback(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
        return ExportBusinessType['付款单导出'];
      case BillTypeEnum['收款单']:
        return ExportBusinessType['收款单导出'];
      case BillTypeEnum['费用单']:
        return ExportBusinessType['费用单导出'];
      case BillTypeEnum['其他收入单']:
        return ExportBusinessType['其他收入单导出'];
      default:
        return ExportBusinessType.其他收入单导出;
    }
  }, [type]);

  const customItems = useMemo(() => {
    if (type === BillTypeEnum['其他收入单']) {
      return [
        {
          key: 'tag',
          authId: '930',
          label: (
            <ModifyExpirationTimeModal
              tableRef={tableRef}
              updateFunc={stockExpenseAndOtherIncomeBillList}
            />
          ),
        },
      ];
    }
  }, [tableRef, type]);

  const handleImportExpanseSheetList = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo) {
        const { url, name } = fileInfo;
        if (!url) {
          return;
        }

        const res = await net.fetch(
          expenseAndOtherIncomeBillImportExpense({
            fileUrl: url,
            fileName: name,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          setTimeout(() => {
            openTab(routerMap.importResult.route, {
              search: {
                businessType: ImportBusinessType.费用单导入,
              },
            });
          }, 500);
        }
      }
    },
    [openTab],
  );

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <Button type="primary" authId={authIdObj?.add} onClick={toAddPage}>
          新增
        </Button>
        {type === BillTypeEnum['费用单'] ? (
          <ImportButton
            authIds={{
              addImport: authIdsMap.expenseSheetList.import,
            }}
            addImportDownloadCustomApi={async () => {
              windowOpen({
                route: `${importTemplateUrl[ImportBusinessType.费用单导入]}?t=${Date.now()}`,
              });
            }}
            businessType={ImportBusinessType.费用单导入}
            title="费用单导入"
            importDesc={[
              {
                text: '导入成功后，系统默认生成草稿状态的单据',
                style: {
                  color: '#FF4D4F',
                },
              },
              {
                text: '导入模板中，红色字体列为必填字段',
              },
              {
                text: '支持导入生成多张费用单：以单据编号区分，相同单据编号为同一张',
              },
              {
                text: '单次导入文件不超过10M',
              },
              {
                text: '导入时结算单位若为物流公司，只支持填写名称',
              },
            ]}
            onOk={handleImportExpanseSheetList}
          />
        ) : null}
        <BatchDropdown
          tableRef={tableRef}
          reload={() => {
            tableRef.current?.reload();
          }}
          customItems={{ after: customItems }}
          deleteProps={{
            authId: authIdObj?.deleteDraft,
            tableId: 'outWarehouseList',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：删除时会自动过滤单据状态=已确认的单据
                </div>
              </>
            ),
            batchResult: true,
            optName: '批量删除草稿',
            onConfirm: (ids: RawValue[], rows) => {
              const filterDraftIdList = rows
                .filter((v) => v.billStatus === FinanceBillStatusType['草稿'])
                .map((v) => v.id);
              if (!filterDraftIdList.length) {
                msgWarn('过滤后无可操作数据，请重新选择');
                return true;
              } else {
                return mutateBatchDelete({ ids: filterDraftIdList.join(',') });
              }
            },
          }}
        />
      </Space>
    );
  }, [
    tableRef,
    authIdObj?.add,
    authIdObj?.deleteDraft,
    customItems,
    mutateBatchDelete,
    toAddPage,
    handleImportExpanseSheetList,
    type,
  ]);

  const requestApi = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return financeReceiveAndPaymentBillQueryOrderList;
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return financeExpenseAndOtherIncomeBillList;
      // default:
      //   return undefined;
    }
  }, [type]);

  const tabsItems: TabsProps['items'] = useMemo(() => {
    const detailName = () => {
      switch (type) {
        case BillTypeEnum['付款单']:
          return '付款明细';
        case BillTypeEnum['收款单']:
          return '收款明细';
        case BillTypeEnum['费用单']:
          return '费用明细';
        case BillTypeEnum['其他收入单']:
          return '其它收入明细';
      }
    };

    const settlementTab = () => {
      const { id = '', billNo } = clickedRow || {};
      switch (type) {
        case BillTypeEnum['付款单']:
        case BillTypeEnum['收款单']:
          return [
            {
              key: TabKeyType['结算明细'],
              label: '结算明细',
              children: (
                <Flex className="flex h-full w-full bg-white" vertical>
                  {clickedRow?.businessDetailSource ===
                  SettlementDetailTypeEnum.按指定条件结算 ? (
                    <ReceiptDetailByCondition
                      billNo={billNo}
                      billId={id}
                      isPay={type === BillTypeEnum['付款单']}
                    />
                  ) : (
                    <ReceiptDetail
                      billId={id}
                      refresh={refresh}
                      searchBillId={tabSearchSettleBillNoId}
                    />
                  )}
                </Flex>
              ),
            },
          ];
        case BillTypeEnum['费用单']: {
          return [
            {
              key: TabKeyType['分摊明细'],
              label: '分摊明细',
              children: (
                <Flex className="flex h-full w-full bg-white" vertical>
                  {!id ? (
                    <Flex
                      className="h-full w-full"
                      align="center"
                      justify="center"
                      vertical
                    >
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    </Flex>
                  ) : (
                    <ShareInfoDetail
                      billNo={billNo}
                      billId={id}
                      refresh={refresh}
                    />
                  )}
                </Flex>
              ),
            },
          ];
        }
        default:
          return [];
      }
    };

    return [
      {
        key: TabKeyType['明细'],
        label: detailName(),
        children: (
          <BillDetail
            // 首付款单因为数据量大，需要传入clickedRow.id调用接口查询
            billId={
              [BillTypeEnum['付款单'], BillTypeEnum['收款单']].includes(type)
                ? clickedRow?.id
                : undefined
            }
            dataSource={clickedRow?.detailList}
            type={type}
          />
        ),
      },
      ...settlementTab(),
      getOperateLogTabItem({
        operateModule,
        searchSource: SystemLogType.ERP,
        recordId: clickedRow?.id ?? '',
      }),
    ];
  }, [clickedRow, type, operateModule, refresh, tabSearchSettleBillNoId]);

  const summaryData = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return {
          receiveTotalAmount: totalAmount,
          allocatedAmount: totalAllocatedAmount,
          waitAllocateAmount: totalWaitAllocatedAmount,
        };
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return {
          detailTotalAmount: totalAmount,
          totalAmount: totalAllocatedAmount,
          waitAllocateAmount: totalWaitAllocatedAmount,
        };
      default:
        return undefined;
    }
  }, [totalAllocatedAmount, totalAmount, totalWaitAllocatedAmount, type]);

  const getExportParams = useCallback(() => {
    const param = form.getFieldsValue();
    const params = {
      queryCondition: {
        labelValue: searchBillNo,
        billNoList: initialBillNoList,
        ...param,
        billType: type,
      },
    };

    return params;
  }, [form, searchBillNo, initialBillNoList, type]);

  return (
    <Flex vertical className="h-0 flex-1">
      <BizTable
        isTableFullScreen
        table={{
          id: '1733903964420',
          columns,
          tableRef,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
            fixed: 'left',
            columnWidth: 50,
          },
          wrapperClassName: 'px-[12px]',
          autoRowClickStyle: true,
          onRow: (record) => ({
            onClick: () => {
              setTabSearchSettleBillNoId(undefined);
              setClickedRow(record);
            },
          }),
        }}
        search={{
          form,
          searchColumns,
          initialValues: {
            billNoList: searchBillNo ? [searchBillNo] : [],
            billDateTime: thisWeek,
            billDateTimeStart: formatDateAndTime(thisWeek[0]),
            billDateTimeEnd: formatDateAndTime(thisWeek[1]),
          },
          onQuery: () => {
            setSelectedRows([]);
          },
          className: 'px-[8px]',
        }}
        exportConfig={{
          businessType: getExportBusinessType(),
          authId: authIdObj?.export ?? '',
          getParams: getExportParams,
        }}
        requestConfig={{
          api: requestApi,
          extraParams: {
            billType: type,
          },
          onRequestFinally: () => {
            setRefresh(!refresh);
          },
          beforeData: {
            beforeListData: (data, res: CommonRecord) => {
              const { list } = res;
              if (list?.length) {
                setClickedRow(list[0]);
              } else {
                setClickedRow(undefined);
              }

              return data;
            },
            beforeSearchData: (data) => {
              void getBillStatisticsAmount(data);
              return data;
            },
          },
        }}
        summaryData={summaryData}
        toolbar={{ left: leftToolbar }}
        bottomView={
          <Flex
            className={clsx(
              styles.finance_bill_tabs_wrap,
              'h-full overflow-hidden',
            )}
          >
            <CustomTabs
              className="w-full"
              items={tabsItems}
              activeKey={tabActiveKey}
              onChange={(key) => {
                setTabActiveKey(key);
              }}
            />
          </Flex>
        }
      />
    </Flex>
  );
};
