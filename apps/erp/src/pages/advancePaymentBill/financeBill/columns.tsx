import { BillSynergyStatus } from '@/components/biz/billSynergyStatus/BillSynergyStatus';
import {
  ColumnWidth,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { defaultDateFormat, enumTransformArray } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  distributorMerchantSelectInputMore,
  userLikeName,
  type FinanceBillDTO,
} from '@slt/services';
import {
  BillOriginType,
  FinanceBillStatusType,
  SupplierType,
  SynergyStatusType,
  TenantQueryNamePrintingType,
  enumToOptions,
  getDateTimeRangesMap,
} from '@slt/utils';
import { isNil } from 'lodash-es';

export const getDateInitValues = (key: string) => {
  const last7Days = getDateTimeRangesMap().last7Days;
  return {
    [key]: last7Days,
    [`${key}Start`]: last7Days[0]?.format(defaultDateFormat.time),
    [`${key}End`]: last7Days[1]?.format(defaultDateFormat.time),
  };
};

const showOperationBtnMap = (record: FinanceBillDTO) => {
  const { billStatus, synergyStatus, createType } = record;
  const isSynergyBill = !isNil(synergyStatus);

  const basicMap = {
    showEdit: true,
    showDelete: true,
    showPass: false,
    showReject: false,
  };

  if (isSynergyBill) {
    basicMap.showEdit = billStatus === FinanceBillStatusType['暂存'];
    basicMap.showDelete = synergyStatus === SynergyStatusType['审核不通过'];
    basicMap.showPass =
      createType === BillOriginType['协同创建'] &&
      billStatus === FinanceBillStatusType['暂存'];
    basicMap.showReject =
      createType === BillOriginType['协同创建'] &&
      billStatus === FinanceBillStatusType['暂存'];
  }

  return basicMap;
};

export const getColumns = ({
  authConf,
  isAdvancePayment,
  toDetailPage,
  onDelete,
  toEditPage,
}: {
  authConf: Record<'add' | 'edit' | 'detail' | 'del' | 'synergyAudit', string>;
  isAdvancePayment: boolean;
  toDetailPage: (record: FinanceBillDTO) => void;
  toEditPage: (record: FinanceBillDTO) => void;
  onDelete: (record: FinanceBillDTO) => void;
}) => {
  const customerNameTitle = isAdvancePayment ? '供应商' : '客户';
  return [
    { width: 'time', title: '单据日期', key: 'billDateTime' },
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      render: (text, record) => (
        <Typography.Link
          authId={{
            authId: authConf.detail,
            authType: 'text',
          }}
          onClick={() => toDetailPage(record)}
        >
          {text}
        </Typography.Link>
      ),
    },
    {
      title: customerNameTitle,
      key: 'customerName',
      render: (_, record) => record?.customerName,
    },
    { title: '业务员', key: 'salesManName' },
    { title: '部门', key: 'departmentName' },
    { title: '单据金额', key: 'totalAmount' },
    { title: '单据备注', key: 'remark' },
    { title: '单据状态', key: 'billStatusText' },
    { title: '单据来源', key: 'createTypeDesc' },
    {
      width: 'action',
      title: '协同状态',
      key: 'synergyStatusDesc',
      render: (_, record) => (
        <BillSynergyStatus
          record={record}
          roleText={isAdvancePayment ? '供应商' : '客户'}
        />
      ),
    },
    {
      width: 'action',
      title: '操作',
      key: 'opts',
      fixed: 'right',
      needExport: false,
      render: (_, record) => {
        const { showEdit, showDelete, showPass, showReject } =
          showOperationBtnMap(record);

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    authId={authConf.edit}
                    onClick={() => toEditPage(record)}
                  >
                    编辑
                  </Typography.Link>
                ),
                authId: authConf.edit,
                key: 'edit',
                show: showEdit,
              },
              {
                label: (
                  <Typography.Link
                    authId={authConf.del}
                    onClick={() => onDelete(record)}
                  >
                    删除
                  </Typography.Link>
                ),
                authId: authConf.del,
                key: 'delete',
                show: showDelete,
              },
              {
                label: (
                  <Typography.Link onClick={() => toDetailPage(record)}>
                    通过
                  </Typography.Link>
                ),
                authId: authConf.synergyAudit,
                key: 'pass',
                show: showPass,
              },
              {
                label: (
                  <Typography.Link onClick={() => toDetailPage(record)}>
                    拒绝
                  </Typography.Link>
                ),
                authId: authConf.synergyAudit,
                key: 'reject',
                show: showReject,
              },
            ]}
          />
        );
      },
    },
  ] as TableColumnType<FinanceBillDTO>[];
};

export const getSearchColumns = ({
  isAdvancePayment,
}: {
  isAdvancePayment: boolean;
}) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
      },
      fieldProps: {
        needMinDate: true,
        showTime: true,
        allowClear: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
      },
    },
    {
      type: isAdvancePayment ? 'supplierTableSelect' : 'clientTableSelect',
      formItemProps: {
        label: isAdvancePayment ? '供应商' : '客户',
        name: 'customerIdList',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        selectTableProps: isAdvancePayment
          ? {
              selectField: 'key',
            }
          : {},
        params: {
          ...(isAdvancePayment
            ? {
                supplierType: SupplierType.全部,
                merchantSupplierTypeList: [
                  TenantQueryNamePrintingType.普通供应商,
                  TenantQueryNamePrintingType.出版社,
                ],
              }
            : {}), // 供应商需查询物流数据
        },
        request: isAdvancePayment
          ? basicSupplierMerchantSelectInput
          : distributorMerchantSelectInputMore,
      },
    },
    {
      type: 'input',
      formItemProps: { label: '单据编号', name: 'billNo' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'staffTableSelect',
      formItemProps: { label: '业务员', name: 'salesManIdList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
      },
    },

    {
      type: 'select',
      formItemProps: { label: '单据状态', name: 'billStatusList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: enumTransformArray(FinanceBillStatusType),
      },
    },
    {
      type: 'input',
      formItemProps: { label: '单据备注', name: 'remark' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'select',
      formItemProps: { label: '单据来源', name: 'createTypeList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: [
          { label: '协同创建', value: BillOriginType.协同创建 },
          { label: '手工创建', value: BillOriginType.手工创建 },
        ],
      },
    },
    {
      type: 'select',
      formItemProps: { label: '协同状态', name: 'synergyStatusList' },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        options: enumToOptions(SynergyStatusType),
      },
    },
  ];

  return searchColumns;
};
