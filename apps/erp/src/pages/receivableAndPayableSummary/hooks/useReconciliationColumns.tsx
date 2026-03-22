import { useOpenTab } from '@/hooks/useOpenTab';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  getBillTypeOptions,
  getBusinessDataByBillData,
  getPageRouteByBillType,
  getSourceDataByBillData,
} from '@/utils/bill';
import {
  ColumnWidth,
  SysTooltip,
  Typography,
  type IOption,
  type TableColumnType,
  TableOperationGroup,
  Flex,
} from '@slt/base-ui';
import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  // basicBillTypeQuery,
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  distributorMerchantSelectInputMore,
  purchaseConfigQueryService,
  type ResponseReconciliationData,
} from '@slt/services';
import {
  BillBusinessType,
  MerchantSourceTypeEnum,
  PLACEHOLDER,
  SystemLogType,
  TenantQueryNamePrintingType,
  UserType,
  enumToOptions,
  type CommonSelectEnumString,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import {
  ReconciliationSettlementStatus,
  ReconciliationStatementStatus,
} from '../types';
import {
  StatementCollectionStatusType,
  StatementPaymentStatusType,
} from '@/pages/statement/types';
import { getTagByUserType } from '@/utils/tags';
import SaleReturnBillListCell from '@/pages/saleStatistics/components/SaleReturnBillListCell';

type ReconciliationData = {
  tableRef: React.RefObject<BizTableRef<ResponseReconciliationData>>;
  tableData: ResponseReconciliationData[];
  customerId: string | null;
  type: 'client' | 'provider';
};

export const useReconciliationColumns = (
  reconciliationData: ReconciliationData,
) => {
  const { tableRef, tableData, customerId, type } = reconciliationData;

  const userInfo = useUserInfo();
  const isSupplier = useMemo(
    () => userInfo?.tenantType === UserType['供应商'],
    [userInfo?.tenantType],
  );
  const isPrintingPlant = useMemo(
    () => userInfo?.tenantType === UserType['印刷厂'],
    [userInfo?.tenantType],
  );
  const isClient = useMemo(() => type === 'client', [type]);
  const receiveText = useMemo(() => (isClient ? '收' : '付'), [isClient]);

  const { openTab } = useOpenTab();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [createTypeList, setCreateTypeList] = useState<IOption[]>([]);

  // const { data: typesList } = useQuery(basicBillTypeQuery());
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  /** 对账单页面 单据类型去掉[付款单, 收款单] */
  const billTypeOptions = useMemo(() => {
    const nameKeys = [
      '销售出库单',
      '采购入库单',
      '采购退货单',
      '费用单',
      '其他收入单',
      '销售退货单',
      '期初应付单',
      '期初应收单',
      '调账单',
    ].filter((key) =>
      isClient
        ? !['采购入库单', '采购退货单', '期初应付单'].includes(key)
        : !['期初应收单'].includes(key),
    );
    const options = getBillTypeOptions(nameKeys);

    return options;
  }, [isClient]);

  const isPrintCoordination = useMemo(
    () => !!purchaseData?.printCoordination,
    [purchaseData?.printCoordination],
  );

  /** 对账客户/供应商下拉接口参数 */
  const customerParams = useMemo(() => {
    if (isClient) {
      // 对账客户
      return {
        // TODO: caomu - 补丁需求-平台账单对账及核销的改动1.9不上
        // excludeSourceList: [MerchantSourceTypeEnum.店铺创建],
      };
    } else {
      // 对账供应商
      return isPrintCoordination
        ? {
            supplierType: 2,
            merchantSupplierTypeList: [
              TenantQueryNamePrintingType.普通供应商,
              TenantQueryNamePrintingType.出版社,
            ],
          }
        : {
            merchantSupplierTypeList: [
              TenantQueryNamePrintingType.普通供应商,
              TenantQueryNamePrintingType.出版社,
              TenantQueryNamePrintingType.印刷厂,
            ],
          };
    }
  }, [isClient, isPrintCoordination]);

  /** 根据单据类型 跳转单据详情 */
  const handleToDetailByBillTypes = useCallback(
    (record: ResponseReconciliationData) => {
      const billType = record.billType;
      const pageRoute = getPageRouteByBillType(billType);
      pageRoute &&
        openTab(pageRoute, {
          search: { id: record.billId },
        });
    },
    [openTab],
  );

  /** 跳转对账单详情 */
  const toReconciliationBillDetail = useCallback(
    (id?: string) => {
      if (!id) {
        return;
      }

      const route = isClient
        ? routerMap.clientStatementDetail.route
        : routerMap.supplierStatementDetail.route;
      openTab(route, { search: { statementId: id } });
    },
    [isClient, openTab],
  );

  /** 跳转销售退货单详情 */
  const toSalesReturnDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.salesReturnedDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  /** 跳转收款单/付款单列表 */
  const handleToBillListPage = useCallback(
    (search: CommonRecord) => {
      const route = isClient
        ? routerMap.receivedBill.route
        : routerMap.payBillList.route;

      openTab(route, {
        tabSearch: {
          ...search,
          billDateTime: [],
        },
      });
    },
    [isClient, openTab],
  );

  /** 选择单据类型 */
  const handleBillTypesChange = useCallback(
    (keys: string[]) => {
      if (!billTypeOptions) {
        return;
      }

      const sourceTypeOptions = getSourceDataByBillData(
        keys,
        billTypeOptions,
        'sourceTypes',
      );
      const businessTypes = getBusinessDataByBillData(
        keys,
        billTypeOptions,
        'businessTypes',
      );

      const hideBusinessTypes = [
        BillBusinessType['费用单现金费用'],
        BillBusinessType[isClient ? '应付调账' : '应收调账'],
      ];
      const businessTypeOptions = businessTypes.filter(
        (r) => !hideBusinessTypes.includes(r.value),
      );

      setBusinessTypes(businessTypeOptions);
      setCreateTypeList(sourceTypeOptions);
    },
    [billTypeOptions, isClient],
  );

  /** 业务对象查询项 */
  const businessObjectSearch = useMemo((): QueryFormListItem[] => {
    switch (type) {
      case 'client': {
        if (isPrintingPlant) {
          return [
            {
              type: 'clientSelect',
              key: 'bizUserIds',
              formItemProps: {
                label: '业务对象',
                name: 'bizUserIds',
              },
              fieldProps: {
                request: basicDistributorMerchantSelectInput,
                params: {
                  merchantCustomerTypeList: [1, 2, 3],
                },
                fieldNames: {
                  label: 'key',
                  value: 'value',
                },
              },
            },
          ];
        }
        return [];
      }
      case 'provider':
        if (isPrintCoordination) {
          return [
            {
              type: 'supplierSelect',
              key: 'bizUserIds',
              formItemProps: {
                label: '业务对象',
                name: 'bizUserIds',
              },
              fieldProps: {
                request: basicSupplierMerchantSelectInput,
                params: {
                  merchantSupplierTypeList: [
                    TenantQueryNamePrintingType.印刷厂,
                  ],
                },
              },
            },
          ];
        }
        return [];
    }
  }, [type, isPrintCoordination, isPrintingPlant]);

  /** 业务对象列表项 */
  const businessObjectColumn = useMemo(() => {
    switch (type) {
      case 'client': {
        if (isPrintingPlant) {
          return [
            {
              width: ColumnWidth.Action,
              title: '业务对象',
              key: 'bizUserName',
            },
          ];
        }
        return [];
      }
      case 'provider':
        if (isPrintCoordination) {
          return [
            {
              width: ColumnWidth.Action,
              title: '业务对象',
              key: 'bizUserName',
            },
          ];
        }
        return [];
    }
  }, [type, isPrintingPlant, isPrintCoordination]);

  const searchColumns: QueryFormListItem[] = [
    {
      type: isClient ? 'clientTableSelect' : 'supplierTableSelect',
      key: 'customerIds',
      formItemProps: {
        label: isClient ? '对账客户' : '对账供应商',
        name: 'customerIds',
        rules: [
          {
            required: true,
            message: `请选择${isClient ? '对账客户' : '对账供应商'}`,
          },
        ],
      },
      fieldProps: {
        manual: !customerId,
        allowClear: false,
        params: customerParams,
        isInputShowTag: true,
        labelInValue: true,
        ...(isClient
          ? {
              selectTableProps: { selectField: 'label' },
              request: distributorMerchantSelectInputMore,
            }
          : {
              selectTableProps: { selectField: 'key' },
              request: basicSupplierMerchantSelectInput,
            }),
      },
    },
    ...businessObjectSearch,
    {
      type: 'rangePicker',
      key: 'billDateRange',
      formItemProps: {
        label: '对账时间范围',
        name: 'billDateRange',
        rules: [
          {
            required: true,
            message: '请选择对账时间范围',
          },
        ],
      },
      fieldProps: {
        needMinDate: true,
        placeholder: '',
        allowClear: false,
        minDate: dayjs('1990-01-01', defaultDateFormat.day),
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
      },
    },
    {
      key: 'billNoList',
      type: 'batchInput',
      formItemProps: {
        label: '单据编号',
        name: 'billNoList',
      },
      fieldProps: {
        placeholder: '请输入单据编号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '外部单号',
        name: 'extOriginalIdList',
      },
      fieldProps: {
        showConfig: false,
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: [
          {
            type: 'batchInput',
            formItemProps: {
              label: '原始订单号',
              name: 'resourcePlatformBillNoList',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              label: '内部订单号',
              name: 'resourceBillNoList',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              label: '线上交易单号',
              name: 'resourceOnlineBillNoList',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              label: '关联售后订单号',
              name: 'afterSaleOrderNoList',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              label: '关联销售退货单号',
              name: 'saleReturnOrderNoList',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
        ],
      },
    },
    {
      key: 'shopIds',
      type: 'shopTableSelect',
      formItemProps: {
        label: '店铺',
        name: 'shopIds',
      },
      fieldProps: {
        placeholder: '请选择店铺',
        mode: 'multiple',
      },
    },
    {
      type: 'select',
      key: 'settlementStatus',
      formItemProps: {
        label: '对账状态',
        name: 'settlementStatus',
      },
      fieldProps: {
        placeholder: '请选择对账状态',
        options: enumToOptions(ReconciliationSettlementStatus),
      },
    },
    {
      type: 'select',
      key: 'statementStatus',
      formItemProps: {
        label: '是否生成对账单',
        name: 'statementStatus',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(ReconciliationStatementStatus),
      },
    },
    {
      type: 'select',
      key: 'receiveStatusList',
      formItemProps: {
        label: `${receiveText}款状态`,
        name: 'receiveStatusList',
      },
      fieldProps: {
        placeholder: `请选择${receiveText}款状态`,
        mode: 'multiple',
        options: isClient
          ? enumToOptions(StatementCollectionStatusType)
          : enumToOptions(StatementPaymentStatusType),
      },
    },
    {
      type: 'select',
      key: 'billTypes',
      formItemProps: {
        label: '单据类型',
        name: 'billTypes',
      },
      fieldProps: {
        maxTagCount: 'responsive',
        mode: 'multiple',
        options: billTypeOptions,
        onChange: handleBillTypesChange,
      },
    },
    {
      type: 'select',
      key: 'businessTypes',
      formItemProps: {
        label: '业务类型',
        name: 'businessTypes',
      },
      fieldProps: {
        maxTagCount: 'responsive',
        mode: 'multiple',
        options: businessTypes,
        placeholder: '请先选择单据类型',
      },
    },
    {
      type: 'select',
      key: 'sourceTypes',
      formItemProps: {
        label: '单据来源',
        name: 'sourceTypes',
      },
      fieldProps: {
        options: createTypeList,
        placeholder: '请先选择单据类型',
      },
    },
  ];

  const tableColumns: TableColumnType<ResponseReconciliationData>[] =
    useMemo(() => {
      const columns: TableColumnType<ResponseReconciliationData>[] = [
        {
          width: 'common',
          title: '对账状态',
          key: 'settlementStatus',
          sort: true,
          render: (value: number) => (
            <Typography.Text type={value ? 'success' : 'danger'}>
              {value ? '已完成' : '未完成'}
            </Typography.Text>
          ),
        },
        {
          width: 'common',
          title: '是否生成对账单',
          key: 'statementStatus',
          sort: true,
          render: (value: number) => (
            <Typography.Text type={value ? 'success' : 'danger'}>
              {value ? '已生成' : '未生成'}
            </Typography.Text>
          ),
        },
        {
          width: 'action',
          title: '对账单号',
          key: 'statementNo',
          sort: true,
          render: (_, record) => {
            const { statementNo, statementId } = record;
            if (!statementNo) {
              return PLACEHOLDER;
            }

            return statementId ? (
              <Typography.Link
                authId={{
                  authId: isClient ? '2280' : '2295',
                  authType: 'text',
                }}
                onClick={() => toReconciliationBillDetail(statementId)}
              >
                {statementNo}
              </Typography.Link>
            ) : (
              <Typography.Text>{statementNo}</Typography.Text>
            );
          },
        },
        {
          width: 'common',
          title: `${receiveText}款状态`,
          key: 'receiveStatus',
          render: (value: number) => {
            return isClient
              ? StatementCollectionStatusType[value]
              : StatementPaymentStatusType[value];
          },
        },
        {
          width: 'action',
          title: `${receiveText}款单号`,
          key: 'receiveBillNo',
          render: (_, record) => {
            const { receiveBillNo, billNo } = record;
            const receiveBillNoList = receiveBillNo?.split(',') ?? [];

            if (!receiveBillNoList.length) {
              return PLACEHOLDER;
            }

            return (
              <Typography.Text ellipsis={{ tooltip: receiveBillNo }}>
                {receiveBillNoList.map((r, i) => (
                  <>
                    <Typography.Link
                      key={r}
                      onClick={() => {
                        handleToBillListPage({
                          billNoList: [r],
                          settleBillNo: billNo,
                        });
                      }}
                    >
                      {r}
                    </Typography.Link>
                    {i < receiveBillNoList.length - 1 ? ' ；' : ''}
                  </>
                ))}
              </Typography.Text>
            );
          },
        },
        {
          width: 'time',
          title: '单据日期',
          key: 'billDateTime',
          sort: true,
        },
        {
          width: 'billNo',
          title: '单据编号',
          key: 'billNo',
          sort: true,
          render: (text: string, record: ResponseReconciliationData) => {
            return text ? (
              <Typography.Link
                style={{
                  color: (type !== 'client' ? !isSupplier : false)
                    ? 'black'
                    : undefined,
                }}
                disabled={type !== 'client' ? !isSupplier : false}
                copyable
                onClick={() => handleToDetailByBillTypes(record)}
              >
                {text}
              </Typography.Link>
            ) : (
              PLACEHOLDER
            );
          },
          batchCopy: true,
        },
        {
          width: 'billNo',
          title: '外部单号',
          dataIndex: 'extOriginalId',
          key: 'extOriginalId',
        },
        {
          title: '单据类型',
          key: 'billTypeName',
          sort: true,
        },
        {
          title: '业务类型',
          key: 'businessName',
          sort: true,
        },
        {
          width: ColumnWidth.Remark,
          title: isClient ? '客户名称' : '供应商名称',
          dataIndex: 'customerName',
          key: 'customerName',
          render: (value: string, record) => {
            if (!value) {
              return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
            }

            const { customerSourceType } = record;
            const TagElement = getTagByUserType({ type: customerSourceType });
            if (!TagElement) {
              return <Typography.Text>{value}</Typography.Text>;
            }
            return (
              <Flex align="center">
                {TagElement}
                <Typography.Text title={value}>{value}</Typography.Text>
              </Flex>
            );
          },
        },
        ...businessObjectColumn,
        {
          title: '店铺',
          key: 'shopName',
        },
        {
          width: 'billNo',
          title: '线上交易单号',
          key: 'resourceOnlineBillNo',
          batchCopy: true,
          rowCopy: true,
        },
        {
          width: 'billNo',
          title: '内部订单号',
          key: 'resourceBillNo',
          render: (value: string) => {
            return value ? (
              <OrderDetails saleOrderId={value} text={value} copyable />
            ) : null;
          },
          batchCopy: true,
        },
        {
          width: 'billNo',
          title: '原始订单号',
          key: 'resourcePlatformBillNo',
          batchCopy: true,
          rowCopy: true,
        },
        {
          width: 'billNo',
          title: '关联售后订单号',
          key: 'relatedAfterOrderNo',
          render: (value: string) => {
            return value ? (
              <AfterSaleDetails saleOrderId={value} text={value} copyable />
            ) : (
              PLACEHOLDER
            );
          },
          batchCopy: true,
        },
        {
          width: 'billNo',
          title: '关联销售退货单号',
          key: 'relatedAfterSaleNo',
          render: (value: string, record) => {
            const { returnBillNoDTOS = [] } = record;
            if (!value) {
              return null;
            }

            const data = returnBillNoDTOS.map((item) => ({
              saleReturnBillNo: item.returnBillNo,
              saleReturnBillId: item.returnBillId,
            }));

            return <SaleReturnBillListCell value={data} copyable />;
          },
          batchCopy: true,
        },
        {
          width: 'remark',
          title: '单据备注',
          key: 'remark',
          sort: true,
        },
        {
          title: '单据来源',
          key: 'sourceTypeDesc',
          sort: true,
        },
        {
          title: '商品数量',
          key: 'totalQuantity',
          sort: true,
        },
        {
          title: '商品总价',
          key: 'goodsTotalAmount',
          sort: true,
        },
        {
          title: `运费${isClient ? '收入' : '成本'}`,
          key: 'freightAmount',
          sort: true,
        },
        {
          title: `应${receiveText}金额`,
          key: 'receivableAmount',
          sort: true,
          titleRender: () => (
            <SysTooltip
              title={`应${receiveText}金额=商品总价+运费${isClient ? '收入' : '成本'}`}
            >
              应{receiveText}金额
            </SysTooltip>
          ),
        },
        {
          title: `已${receiveText}金额`,
          key: 'receivedAmount',
          sort: true,
          titleRender: () => (
            <SysTooltip
              title={`统计结算到该单据上的已${receiveText}金额（已${receiveText}金额包含单据上使用预${receiveText}款的已${receiveText}+单据上的现结${receiveText}款的已${receiveText}+${receiveText}款单${receiveText}款的已${receiveText}）`}
            >
              已{receiveText}金额
            </SysTooltip>
          ),
        },
        {
          title: `待${receiveText}金额`,
          key: 'arrearsAmount',
          sort: true,
        },
        // {
        //   title: `应${receiveText}余额`,
        //   key: 'balanceReceivable',
        //   titleRender: () => (
        //     <SysTooltip
        //       title={`第一行的应${receiveText}余额=表头的此前应${receiveText}+当前行的待${receiveText}金额，其余行的应${receiveText}余额=上一行的应${receiveText}余额+当前行的待${receiveText}金额`}
        //     >
        //       应{receiveText}余额
        //     </SysTooltip>
        //   ),
        // },
        {
          title: '业务员',
          key: 'salesManName',
        },
        {
          title: '部门',
          key: 'departmentName',
        },
        {
          width: 'action',
          title: '操作',
          key: 'action',
          fixed: 'right',
          render: (_, record) => {
            return (
              <TableOperationGroup
                operationList={[
                  {
                    label: (
                      <OperationLogModal
                        id={record.id}
                        operateModule={
                          isClient
                            ? routerMap.clientReconciliation.name
                            : routerMap.providerReconciliation.name
                        }
                        searchSource={SystemLogType.ERP}
                        tableId="1742376226"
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

      return columns;
    }, [
      businessObjectColumn,
      isClient,
      receiveText,
      toReconciliationBillDetail,
      type,
      isSupplier,
      handleToDetailByBillTypes,
      handleToBillListPage,
    ]);

  return {
    searchColumns,
    tableColumns,
    isClient,
    receiveText,
    setBusinessTypes,
    setCreateTypeList,
    handleToBillListPage,
  };
};
