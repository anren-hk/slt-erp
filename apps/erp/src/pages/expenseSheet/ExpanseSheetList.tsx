import { BaseBillList } from '@/components/biz/baseBillList/BaseBillList';
import { useBillTypeConfig } from '@/components/biz/baseBillList/hooks/useBillTypeConfig';
import { businessTypeOptions } from '@/constants/billTypeAndBusinessTypeOptions';
import { routerMap } from '@/router/routerMap';
import { Typography, type TableColumnType } from '@slt/base-ui';
import { toNumber } from '@slt/base-utils';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { type FinanceBillDTO } from '@slt/services';
import { AMOUNT_DECIMALS, BillTypeEnum, PLACEHOLDER } from '@slt/utils';
import { useMemo, useRef } from 'react';
import { expanseSearchColumns } from './columns';

/** 费用单 */
const ExpanseSheetList = () => {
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
  } = useBillTypeConfig({
    type: BillTypeEnum['费用单'],
  });

  const searchColumns = useMemo((): QueryFormListItem[] => {
    return [
      billDataTimeSearchColumn,
      labelValueSearchColumn,
      billStatusSearchColumn,
      {
        key: 'shopIdList',
        type: 'shopSelect',
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
        fieldProps: {
          placeholder: '请选择店铺',
          mode: 'multiple',
          maxTagCount: 'responsive',
        },
      },
      customerIdListSearchColumn,
      ...expanseSearchColumns,
      salesManIdListSearchColumn,
      {
        type: 'select',
        formItemProps: { label: '业务类型', name: 'businessTypeList' },
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: businessTypeOptions['FY14000'],
        },
      },
      createTypeSearchColumn,
    ];
  }, [
    billDataTimeSearchColumn,
    billStatusSearchColumn,
    createTypeSearchColumn,
    labelValueSearchColumn,
    salesManIdListSearchColumn,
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
        title: '业务类型',
        key: 'businessTypeName',
      },
      {
        title: '单据状态',
        key: 'billStatusText',
      },
      {
        title: '结算单位',
        key: 'customerName',
      },
      {
        title: '店铺',
        key: 'shopName',
      },
      {
        title: '费用用途',
        key: 'expensePurposeName',
      },
      {
        title: '分摊方法',
        key: 'shareModeText',
        render: (_: string, record) => {
          const { shareConfigInfo } = record;
          const { shareModeText } = shareConfigInfo ?? {};
          if (!shareModeText) {
            return PLACEHOLDER;
          }

          return shareModeText;
        },
      },
      {
        title: '分摊类型',
        key: 'shareTypeText',
        render: (_: string, record) => {
          const { shareConfigInfo } = record;
          const { shareTypeText } = shareConfigInfo ?? {};
          if (!shareTypeText) {
            return PLACEHOLDER;
          }

          return shareTypeText;
        },
      },
      {
        title: '分摊方式',
        key: 'shareWayText',
        render: (_: string, record) => {
          const { shareConfigInfo } = record;
          const { shareWayText } = shareConfigInfo ?? {};
          if (!shareWayText) {
            return PLACEHOLDER;
          }

          return shareWayText;
        },
      },
      {
        width: 'number',
        title: '费用金额',
        key: 'detailTotalAmount',
        render: (totalAmount: string) => {
          return totalAmount;
        },
      },
      {
        width: 'number',
        title: '已付款金额',
        key: 'totalAmount',
        render: (allocatedAmount: string) => {
          return allocatedAmount ?? '0.00';
        },
      },
      {
        width: 'number',
        title: '待付款金额',
        key: 'waitAllocatedAmount',
        render: (_: string, record: FinanceBillDTO) => {
          return (
            (toNumber(record.detailTotalAmount) ?? 0) -
            (toNumber(record.totalAmount) ?? 0)
          ).toFixed(AMOUNT_DECIMALS);
        },
      },
      {
        title: '付款帐户',
        key: 'settleAccountName',
      },
      {
        title: '结算方式',
        key: 'settlementTypeName',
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
        title: '单据来源',
        key: 'createTypeDesc',
      },
    ];
  }, [authIds?.detail, toDetailPage]);

  return (
    <BaseBillList
      operateModule={routerMap.expenseSheetList.name}
      type={BillTypeEnum['费用单']}
      tableColumns={columns}
      searchColumns={searchColumns}
      authIdObj={authIds}
      toDetailPage={toDetailPage}
      toAddPage={toAddPage}
      tableRef={tableRef}
    />
  );
};

export default ExpanseSheetList;
