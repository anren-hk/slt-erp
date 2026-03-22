import type { QueryFormListItem } from '@slt/biz-ui';
import {
  BillBusinessType,
  PLACEHOLDER,
  type CommonSelectEnumString,
} from '@slt/utils';
import {
  ColumnWidth,
  Typography,
  type IOption,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicBillTypeQuery,
  type ResponseReconciliationData,
} from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@slt/net-query';
import { getBillType } from './utils';
import {
  getBillTypeOptions,
  getBusinessDataByBillData,
  getPageRouteByBillType,
  getSourceDataByBillData,
} from '@/utils/bill';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import type { SelectStatementModalProps } from './type';
import { routerMap } from '@/router/routerMap';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';

export const useColumns = (options: SelectStatementModalProps) => {
  const { type, afterOk, billTypes, ...rest } = options;
  const { openTab } = useOpenTab();
  const { data: typesList } = useQuery(basicBillTypeQuery());
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [createTypeList, setCreateTypeList] = useState<IOption[]>([]);

  /** 选择单据类型 */
  const handleBillTypesChange = useCallback(
    (keys: string[]) => {
      if (!billTypes) {
        return;
      }

      const sourceTypeOptions = getSourceDataByBillData(
        keys,
        billTypes,
        'sourceTypes',
      );
      const businessTypes = getBusinessDataByBillData(
        keys,
        billTypes,
        'businessTypes',
      );

      const hideBusinessTypes = [
        BillBusinessType['费用单现金费用'],
        BillBusinessType[type === 1 ? '应付调账' : '应收调账'],
      ];
      const businessTypeOptions = businessTypes.filter(
        (r) => !hideBusinessTypes.includes(r.value as BillBusinessType),
      );

      setBusinessTypes(businessTypeOptions);
      setCreateTypeList(sourceTypeOptions);
    },
    [billTypes, type],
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

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'batchInput',
        formItemProps: {
          label: '单据编号',
          name: 'billNoList',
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
                label: '售后订单号',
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
                label: '销售退货单号',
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
        type: 'select',
        key: 'billTypes',
        formItemProps: {
          label: '单据类型',
          name: 'billTypes',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: billTypes,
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
        },
      },
    ],
    [billTypes, businessTypes, createTypeList, handleBillTypesChange],
  );

  const columns: TableColumnType<ResponseReconciliationData>[] = useMemo(
    () => [
      {
        width: ColumnWidth.Time,
        title: '单据日期',
        dataIndex: 'billDateTime',
        key: 'billDateTime',
      },
      {
        width: ColumnWidth.Action,
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        render: (text: string, record: ResponseReconciliationData) => {
          return (
            <Typography.Link onClick={() => handleToDetailByBillTypes(record)}>
              {text}
            </Typography.Link>
          );
        },
      },
      {
        width: ColumnWidth.Common,
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        width: ColumnWidth.Action,
        title: '业务类型',
        key: 'businessName',
      },
      {
        width: ColumnWidth.Action,
        title: '店铺',
        key: 'shopName',
      },
      {
        width: ColumnWidth.Action,
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: ColumnWidth.Action,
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
        width: ColumnWidth.Action,
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: ColumnWidth.Action,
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
        width: ColumnWidth.Action,
        title: '关联售后退货单号',
        key: 'relatedAfterSaleNo',
        render: (_: string, record: ResponseReconciliationData) => {
          const { relatedAfterSaleNo, relatedAfterSaleId } = record;
          return relatedAfterSaleNo && relatedAfterSaleId ? (
            <Typography.Link
              authId={{
                authId: '1055',
                authType: 'text',
              }}
              onClick={() => toSalesReturnDetail(relatedAfterSaleId)}
              copyable
            >
              {relatedAfterSaleNo}
            </Typography.Link>
          ) : (
            PLACEHOLDER
          );
        },
        batchCopy: true,
      },
      {
        width: ColumnWidth.Remark,
        title: '单据备注',
        key: 'remark',
      },
      {
        width: ColumnWidth.Action,
        title: '单据来源',
        key: 'sourceTypeDesc',
      },
      {
        width: ColumnWidth.Action,
        title: '业务员',
        key: 'salesManName',
      },
      {
        width: ColumnWidth.Action,
        title: '部门',
        key: 'departmentName',
      },
    ],
    [handleToDetailByBillTypes, toSalesReturnDetail],
  );

  return {
    type,
    afterOk,
    searchColumns,
    columns,
    billTypes,
    ...rest,
  } as const;
};
