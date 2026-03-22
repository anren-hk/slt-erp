import {
  ColumnWidth,
  Switch,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { enableBooleanOptions } from '@slt/utils';

export const getColumns = ({
  onDelete,
  onEdit,
  onEnable,
}: {
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onEnable: (id: string, checked: boolean) => void;
}): Array<TableColumnType<CommonRecord>> => {
  return [
    {
      title: '策略名称',
      key: 'strategyName',
    },
    {
      title: '供应商',
      key: 'merchantName',
    },
    {
      title: '优先级',
      key: 'strategyOrder',
    },
    {
      title: '备注',
      key: 'remark',
    },
    {
      title: '来源',
      key: 'typeName',
    },
    {
      title: '启用状态',
      key: 'enable',
      render: (value, record) => (
        <Switch
          enableAuthId="2074"
          disuseAuthId="2075"
          checked={!!value}
          onChange={(checked) => {
            onEnable(record.id, checked);
          }}
        />
      ),
    },
    {
      title: '创建人',
      key: 'createUserName',
    },
    {
      title: '创建时间',
      key: 'gmtCreate',
    },
    {
      title: '更新时间',
      key: 'gmtModified',
    },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => onEdit(record.id)}>
                    编辑
                  </Typography.Link>
                ),
                authId: '833',
                key: '编辑',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    authId="834"
                    onClick={() => onDelete(record.id)}
                  >
                    删除
                  </Typography.Link>
                ),
                authId: '834',
                key: '删除',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'rangePicker',
    formItemProps: { label: '创建时间', name: 'create' },
    fieldProps: {
      needMinDate: true,
      format: 'YYYY-MM-DD',
      allowClear: true,
      fieldNames: {
        start: 'createStartTime',
        end: 'createEndTime',
      },
    },
  },
  {
    type: 'input',
    formItemProps: { label: '策略名称', name: 'strategyName' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'input',
    formItemProps: { label: '规格编码', name: 'skuNo' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'supplierSelect',
    formItemProps: { label: '供应商', name: 'merchantId' },
    fieldProps: {
      placeholder: '请选择',
      params: {
        enable: true,
        cooperationStatus: 4, // 已合作的供应商
      },
      request: basicSupplierMerchantSelectInput,
    },
  },
  {
    type: 'select',
    formItemProps: { label: '是否启用', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: enableBooleanOptions,
    },
  },
  {
    type: 'input',
    formItemProps: { label: '备注', name: 'remark' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
];
