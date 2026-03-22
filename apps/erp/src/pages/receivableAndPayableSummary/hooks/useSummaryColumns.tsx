import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ColumnWidth,
  SysTooltip,
  TableOperationGroup,
  Typography,
  type FormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  purchaseConfigQueryService,
  type ResponseSummaryData,
} from '@slt/services';
import {
  enumToOptions,
  MerchantSourceTypeEnum,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { useQuery } from '@slt/net-query';
import {
  EOperation,
  EStatusFilter,
  ReceivableAndPayableFilter,
  type SummarySearchFormValues,
} from '../types';
import { useCallback, useMemo } from 'react';

const { Link } = Typography;

type Props = {
  type: 'receivable' | 'payable';
  form: FormInstance<SummarySearchFormValues>;
};

export const useSummaryColumns = ({ type, form }: Props) => {
  const { openTab } = useOpenTab();
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  const isReceivable = useMemo(() => type === 'receivable', [type]);

  const nameText = isReceivable ? '客户' : '供应商';

  const summaryTypeText = isReceivable ? '收' : '付';

  const handleGetSearchTimeParams = useCallback(() => {
    const { startTime, endTime } = form.getFieldsValue();
    return startTime && endTime ? { startTime, endTime } : {};
  }, [form]);

  const handleToReconciliation = useCallback(
    (record: ResponseSummaryData) => {
      let route = isReceivable
        ? routerMap.clientReconciliation.route
        : routerMap.providerReconciliation.route;
      if (record.logisticsProvider) {
        route = routerMap.logisticsReconciliation.route;
      }

      openTab(route, {
        tabSearch: {
          customerId: record.customerId,
          customerName: record.customerName,
          // 物流供应商对账，需要传递物流供应商id
          ...(record.logisticsProvider
            ? { userLogisticsId: record.userLogisticsId }
            : {}),
          ...handleGetSearchTimeParams(),
        },
      });
    },
    [isReceivable, openTab, handleGetSearchTimeParams],
  );

  const handleToDetail = useCallback(
    (
      type: EOperation,
      record: ResponseSummaryData,
      event: React.MouseEvent,
    ) => {
      event.stopPropagation();

      let route = '';
      switch (type) {
        case EOperation.应收明细:
          route = routerMap.receivableDetail.route;
          break;
        case EOperation.预收明细:
          route = routerMap.preReceivableDetail.route;
          break;
        case EOperation.应付明细:
          route = routerMap.payableDetail.route;
          break;
        case EOperation.预付明细:
          route = routerMap.prePayableDetail.route;
          break;
      }

      if (route) {
        openTab(route, {
          search: {
            customerId: record.customerId,
            customerName: record.customerName,
            ...handleGetSearchTimeParams(),
          },
        });
      }
    },
    [handleGetSearchTimeParams, openTab],
  );

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      key: 'time',
      formItemProps: {
        label: '时间范围',
        name: 'time',
      },
      fieldProps: {
        placeholder: '请选择',
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
        needMinDate: true,
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
      },
    },
    {
      type: isReceivable ? 'clientTableSelect' : 'supplierTableSelect',
      key: 'customerId',
      formItemProps: {
        label: nameText,
        name: 'customerId',
      },
      fieldProps: {
        manual: true,
        params: isReceivable
          ? {
              // TODO: caomu - 补丁需求-平台账单对账及核销的改动1.9不上
              // excludeSourceList: [MerchantSourceTypeEnum.店铺创建],
            }
          : {
              ...(purchaseData?.printCoordination
                ? {
                    supplierType: 2,
                    merchantSupplierTypeList: [
                      TenantQueryNamePrintingType.普通供应商,
                      TenantQueryNamePrintingType.出版社,
                    ],
                  }
                : {
                    supplierType: 2,
                    merchantSupplierTypeList: [
                      TenantQueryNamePrintingType.普通供应商,
                      TenantQueryNamePrintingType.出版社,
                      TenantQueryNamePrintingType.印刷厂,
                    ],
                  }),
            },
        selectTableProps: {
          selectField: 'key',
        },
        request: isReceivable
          ? basicDistributorMerchantSelectInput
          : basicSupplierMerchantSelectInput,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '状态过滤',
        name: 'status',
      },
      fieldProps: {
        options: enumToOptions(EStatusFilter),
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: `应${summaryTypeText}过滤`,
        name: 'amountShowType',
      },
      fieldProps: {
        options: enumToOptions(ReceivableAndPayableFilter),
      },
    },
  ];

  const tableColumns = [
    {
      width: ColumnWidth.Action,
      title: `${nameText}名称`,
      key: 'customerName',
    },
    {
      width: ColumnWidth.Number,
      title: `${nameText}编码`,
      key: 'customerCode',
    },
    {
      width: ColumnWidth.Action,
      title: `${nameText}标签`,
      key: 'customerTag',
      render: (tag: string[] | undefined) => {
        return <Typography.Text>{tag ? tag.join('，') : '-'}</Typography.Text>;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '业务用途',
      key: 'business',
      render: (tag: string[] | undefined) => {
        return <Typography.Text>{tag ? tag.join('，') : '-'}</Typography.Text>;
      },
    },
    {
      width: ColumnWidth.Common,
      title: '状态',
      key: 'status',
    },
    {
      width: ColumnWidth.Common,
      title: `此前预${summaryTypeText}`,
      key: 'beforeAdvanceAmount',
      titleRender: () => (
        <SysTooltip
          title={`此前预${summaryTypeText}指的是截止到查询开始时间之前${isReceivable ? '对该客户收的' : '我付给供应商的'}历史预${summaryTypeText}款合计`}
        >{`此前预${summaryTypeText}`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Common,
      title: `预${summaryTypeText}发生额`,
      key: 'currentAdvanceAmount',
      titleRender: () => (
        <SysTooltip
          title={`预${summaryTypeText}发生额指的是查询时间范围内对该${nameText}收的预${summaryTypeText}款合计`}
        >{`预${summaryTypeText}发生额`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Action,
      title: `预${summaryTypeText}余额`,
      key: 'advanceAmount',
      titleRender: () => (
        <SysTooltip
          title={`预${summaryTypeText}余额=此前预${summaryTypeText}+预${summaryTypeText}发生额`}
        >{`预${summaryTypeText}余额`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Number,
      title: `此前应${summaryTypeText}`,
      key: 'beforeArrearsAmount',
      titleRender: () => (
        <SysTooltip
          title={`此前应${summaryTypeText}指的是截止到查询开始时间之前${isReceivable ? '对该客户收的' : '我应该付给供应商的'}历史应${summaryTypeText}款合计`}
        >{`此前应${summaryTypeText}`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Number,
      title: `应${summaryTypeText}发生额`,
      key: 'currentArrearsAmount',
      titleRender: () => (
        <SysTooltip
          title={`应${summaryTypeText}发生额指的是查询时间范围内对该${nameText}的应${summaryTypeText}金额合计`}
        >{`应${summaryTypeText}发生额`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Number,
      title: `应${summaryTypeText}余额`,
      key: 'arrearsAmount',
      titleRender: () => (
        <SysTooltip
          title={`应${summaryTypeText}余额=此前应${summaryTypeText}+应${summaryTypeText}发生额`}
        >{`应${summaryTypeText}余额`}</SysTooltip>
      ),
    },
    {
      width: ColumnWidth.Action,
      title: '操作',
      fixed: 'right',
      key: 'updateUser',
      needExport: false,
      render: (_: string, record: ResponseSummaryData) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                key: 'receivableDetails',
                label: (
                  <Link
                    authId="821"
                    onClick={(event) =>
                      handleToDetail(EOperation.应收明细, record, event)
                    }
                  >
                    {EOperation[1]}
                  </Link>
                ),
                authId: '821',
                show: isReceivable,
              },
              {
                key: 'advanceReceiptDetails',
                label: (
                  <Link
                    authId="822"
                    onClick={(event) =>
                      handleToDetail(EOperation.预收明细, record, event)
                    }
                  >
                    {EOperation[2]}
                  </Link>
                ),
                authId: '822',
                show: isReceivable,
              },
              {
                key: 'payableDetails',
                label: (
                  <Link
                    authId="943"
                    onClick={(event) =>
                      handleToDetail(EOperation.应付明细, record, event)
                    }
                  >
                    {EOperation[3]}
                  </Link>
                ),
                authId: '943',
                show: type === 'payable',
              },
              {
                key: 'advancePayableDetails',
                label: (
                  <Link
                    authId="944"
                    onClick={(event) =>
                      handleToDetail(EOperation.预付明细, record, event)
                    }
                  >
                    {EOperation[4]}
                  </Link>
                ),
                authId: '944',
                show: type === 'payable',
              },
              {
                key: 'toReconciliation',
                label: (
                  <Link
                    authId={isReceivable ? '816' : '938'}
                    onClick={() => handleToReconciliation(record)}
                  >
                    去对账
                  </Link>
                ),
                authId: isReceivable ? '816' : '938',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ] as TableColumnType<ResponseSummaryData>[];

  const summaryData = [
    {
      key: 'advanceAmount',
      needDecimals: 2,
    },
    {
      key: 'arrearsAmount',
      needDecimals: 2,
    },
  ];

  return {
    searchColumns,
    tableColumns,
    summaryData,
  };
};
