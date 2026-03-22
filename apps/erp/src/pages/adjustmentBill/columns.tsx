import {
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  basicMerchantBaseInfoSelectInput,
  iacUserSelectInputMore,
  type FinanceAdjustAccountQueryOrderListDTO,
} from '@slt/services';
import {
  BillBusinessType,
  CommonBillStatusType,
  PLACEHOLDER,
  SystemLogType,
  TenantQueryNamePrintingType,
  enumToOptions,
} from '@slt/utils';
import { type AdjustBillBusinessType } from './AdjustmentBillList.type';
import { authIdsMap } from '@/constants/authIds';
import { DeleteBillModal } from './components/deleteBillModal/DeleteBillModal';
import { businessTypeOptions } from '@/constants/billTypeAndBusinessTypeOptions';
import { CheckBeforeEditBill } from './components/checkBeforeEditBill/CheckBeforeEditBill';
import { routerMap } from '@/router/routerMap';

export const getColumns = ({
  tableRef,
  toDetailPage,
}: {
  tableRef: React.RefObject<BizTableRef<FinanceAdjustAccountQueryOrderListDTO>>;
  toDetailPage: (id: string) => void;
}): TableColumnType<FinanceAdjustAccountQueryOrderListDTO>[] => {
  return [
    {
      width: 'time',
      key: 'billDateTime',
      title: '单据日期',
    },
    {
      width: 'billNo',
      key: 'billNo',
      title: '单据编号',
      render: (value, record) => {
        return (
          <Typography.Link
            authId={{
              authId: authIdsMap.adjustmentBill.detail,
              authType: 'text',
            }}
            onClick={() => toDetailPage(record.id)}
          >
            {value}
          </Typography.Link>
        );
      },
    },
    {
      key: 'businessType',
      title: '业务类型',
      render: (value) =>
        value === BillBusinessType['应收调账'] ? '应收调账' : '应付调账',
    },
    {
      key: 'billStatus',
      title: '单据状态',
      render: (value) => CommonBillStatusType[value],
    },
    {
      key: 'customerName',
      title: '调账对象',
    },
    {
      key: 'salesManName',
      title: '业务员',
    },
    {
      key: 'departmentName',
      title: '部门',
    },
    {
      width: 'remark',
      key: 'remark',
      title: '单据备注',
    },
    {
      key: 'beforeAmount',
      title: '调账前金额',
      render: (_, record) => {
        const { beforeAmount = PLACEHOLDER } = record?.detail || {};
        return beforeAmount;
      },
    },
    {
      key: 'amount',
      title: '调账金额',
      render: (_, record) => {
        const { amount = PLACEHOLDER } = record?.detail || {};
        return amount;
      },
    },
    {
      key: 'afterAmount',
      title: '调账后金额',
      render: (_, record) => {
        const { afterAmount = PLACEHOLDER } = record?.detail || {};
        return afterAmount;
      },
    },
    {
      key: 'action',
      width: 'action',
      title: '操作',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: <CheckBeforeEditBill record={record} />,
                key: 'edit',
                authId: authIdsMap.adjustmentBill.edit,
                show: true,
              },
              {
                label: <DeleteBillModal record={record} tableRef={tableRef} />,
                key: 'delete',
                authId: authIdsMap.adjustmentBill.delete,
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.adjustmentBill.name}
                    searchSource={SystemLogType.ERP}
                    tableId={record.id}
                    id={record.id}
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
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      key: 'billDateTime',
      type: 'rangePicker',
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
      },
      fieldProps: {
        showTime: true,
        needMinDate: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
      },
    },
    {
      key: 'billStatus',
      type: 'select',
      formItemProps: {
        label: '单据状态',
        name: 'billStatus',
      },
      fieldProps: {
        options: enumToOptions(CommonBillStatusType),
      },
    },
    {
      key: 'businessType',
      type: 'select',
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
      },
      fieldProps: {
        options: businessTypeOptions['TZ31000'],
      },
    },
    {
      key: 'customerIdList',
      type: 'apiSelect',
      formItemProps: {
        label: '调账对象',
        name: 'customerIdList',
      },
      fieldProps: {
        mode: 'multiple',
        params: {
          merchantSupplierTypeList: [
            TenantQueryNamePrintingType.普通供应商,
            TenantQueryNamePrintingType.出版社,
            TenantQueryNamePrintingType.印刷厂,
          ],
        },
        request: basicMerchantBaseInfoSelectInput,
      },
    },
    {
      key: 'labelValue',
      type: 'input',
      formItemProps: {
        label: '快速查询',
        name: 'labelValue',
      },
      fieldProps: {
        placeholder: '请输入单据编号/单据备注查询',
      },
    },
    {
      key: 'salesManIdList',
      type: 'staffTableSelect',
      formItemProps: {
        label: '业务员',
        name: 'salesManIdList',
      },
      fieldProps: {
        mode: 'multiple',
      },
    },
  ];
};
