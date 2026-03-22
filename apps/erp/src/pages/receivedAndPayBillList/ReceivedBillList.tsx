import { BillSynergyStatus } from '@/components/biz';
import { BaseBillList } from '@/components/biz/baseBillList/BaseBillList';
import { useBillTypeConfig } from '@/components/biz/baseBillList/hooks/useBillTypeConfig';
import { routerMap } from '@/router/routerMap';
import { Typography, type TableColumnType } from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { type FinanceBillDTO } from '@slt/services';
import {
  BillTypeEnum,
  PLACEHOLDER,
  SynergyStatusType,
  enumToOptions,
} from '@slt/utils';
import { useCallback, useMemo, useRef } from 'react';
import {
  SettlementDetailTypeEnum,
  SettlementTypeByClientEnum,
} from '../receivedAndPayBillDetail/types';

/** 收款单 */
const ReceivedBillList = () => {
  const tableRef = useRef<BizTableRef<FinanceBillDTO>>(null);

  const {
    authIds,
    billDataTimeSearchColumn,
    labelValueSearchColumn,
    salesManIdListSearchColumn,
    billStatusSearchColumn,
    createTypeSearchColumn,
    customerIdListSearchColumn,
    toDetailPage,
    toAddPage,
    openTab,
  } = useBillTypeConfig({
    type: BillTypeEnum['收款单'],
  });

  const searchColumns = useMemo((): QueryFormListItem[] => {
    return [
      billDataTimeSearchColumn,
      customerIdListSearchColumn,
      {
        type: 'batchInput',
        key: 'billNoList',
        formItemProps: {
          label: '单据编号',
          name: 'billNoList',
        },
        fieldProps: {
          placeholder: '请输入单据编号',
          allowClear: true,
          vagueTypeName: 'billNoMatchType',
        },
      },
      {
        type: 'batchInput',
        key: 'businessBillNoList',
        formItemProps: {
          label: '明细包含单号',
          name: 'businessBillNoList',
        },
        fieldProps: {
          placeholder: '请输入结算明细包含单号',
          allowClear: true,
          showConfig: false,
        },
      },
      {
        type: 'select',
        formItemProps: { label: '结算方法', name: 'businessDetailSource' },
        fieldProps: {
          options: enumToOptions(SettlementDetailTypeEnum),
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '结算方式',
          name: 'businessDetailSettlementType',
        },
        fieldProps: {
          options: enumToOptions(SettlementTypeByClientEnum),
        },
      },
      salesManIdListSearchColumn,
      {
        type: 'select',
        formItemProps: { label: '协同状态', name: 'synergyStatusList' },
        fieldProps: {
          placeholder: '请选择',
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(SynergyStatusType),
        },
      },
      billStatusSearchColumn,
      createTypeSearchColumn,
      labelValueSearchColumn,
    ];
  }, [
    billDataTimeSearchColumn,
    billStatusSearchColumn,
    labelValueSearchColumn,
    salesManIdListSearchColumn,
    createTypeSearchColumn,
    customerIdListSearchColumn,
  ]);

  const columns = useMemo((): TableColumnType<FinanceBillDTO>[] => {
    return [
      {
        width: 'time',
        key: 'billDateTime',
        title: '单据日期',
      },
      {
        width: 'billNo',
        title: '单据编号',
        key: 'billNo',
        render: (billNo: string, record: FinanceBillDTO) => {
          return (
            <Typography.Link
              authId={{
                authId: authIds?.detail ?? '',
                authType: 'text',
              }}
              onClick={() => toDetailPage(record.id || '')}
            >
              {billNo}
            </Typography.Link>
          );
        },
      },
      {
        title: '单据状态',
        key: 'billStatusText',
      },
      {
        title: '客户',
        key: 'customerName',
      },
      {
        title: '业务员',
        key: 'salesManName',
      },
      {
        title: '部门',
        key: 'departmentName',
      },
      {
        width: 'remark',
        title: '单据备注',
        key: 'remark',
      },
      {
        title: '结算方法',
        key: 'businessDetailSource',
        render: (value: SettlementDetailTypeEnum) => {
          if (!value) {
            return PLACEHOLDER;
          }
          return SettlementDetailTypeEnum[value];
        },
      },
      {
        title: '结算方式',
        key: 'businessDetailSettlementType',
        render: (value: SettlementTypeByClientEnum) => {
          if (!value) {
            return PLACEHOLDER;
          }
          return SettlementTypeByClientEnum[value];
        },
      },
      {
        width: 'number',
        title: '金额',
        key: 'receiveTotalAmount',
        render: (totalAmount: string) => {
          return totalAmount;
        },
      },
      {
        width: 'number',
        title: '已分配金额',
        key: 'allocatedAmount',
        render: (allocatedAmount: string) => {
          return allocatedAmount;
        },
      },
      {
        width: 'number',
        title: '待分配金额',
        key: 'waitAllocateAmount',
        render: (_: string, record: FinanceBillDTO) => {
          return (
            (toNumber(record.receiveTotalAmount) ?? 0) -
            (toNumber(record.allocatedAmount) ?? 0)
          ).toFixed(2);
        },
      },
      {
        title: '单据来源',
        key: 'createTypeDesc',
      },
      {
        width: 'action',
        title: '协同状态',
        key: 'synergyStatusDesc',
        render: (_: unknown, record: CommonRecord) => (
          <BillSynergyStatus record={record} roleText="客户" />
        ),
      },
    ];
  }, [authIds?.detail, toDetailPage]);

  const toSettlePage = useCallback(
    (id: string) => {
      openTab(routerMap.receivedBillSettle.route, {
        search: { id },
      });
    },
    [openTab],
  );

  return (
    <BaseBillList
      operateModule={routerMap.receivedBill.name}
      type={BillTypeEnum['收款单']}
      tableColumns={columns}
      searchColumns={searchColumns}
      authIdObj={authIds}
      toDetailPage={toDetailPage}
      toAddPage={toAddPage}
      toSettlePage={toSettlePage}
      tableRef={tableRef}
    />
  );
};

export default ReceivedBillList;
