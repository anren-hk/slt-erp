import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, TableOperationGroup, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import type { FinanceSettleTypeConfigPageQueryDTO } from '@slt/services';
import { AddOrEditSettleTypeModal } from '@/components/biz';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';

export const getColumns = ({
  reload,
  onDelete,
}: {
  reload: () => void;
  onDelete: (record: FinanceSettleTypeConfigPageQueryDTO) => void;
}): Array<TableColumnType<CommonRecord>> => {
  return [
    { title: '结算方式编码', key: 'settleConfigNo' },
    { title: '结算方式名称', key: 'settleConfigName' },
    {
      title: '状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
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
                  <AddOrEditSettleTypeModal
                    type="edit"
                    record={record as FinanceSettleTypeConfigPageQueryDTO}
                    reload={reload}
                    trigger={(onClick) => (
                      <Typography.Link onClick={onClick}>编辑</Typography.Link>
                    )}
                  />
                ),
                key: '编辑',
                show: true,
                authId: '117',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() =>
                      onDelete(record as FinanceSettleTypeConfigPageQueryDTO)
                    }
                  >
                    删除
                  </Typography.Link>
                ),
                key: '删除',
                show: true,
                authId: '118',
              },
              {
                label: (
                  <AddOrEditSettleTypeModal
                    type="copy"
                    record={record as FinanceSettleTypeConfigPageQueryDTO}
                    reload={reload}
                    trigger={(onClick) => (
                      <Typography.Link onClick={onClick}>复制</Typography.Link>
                    )}
                  />
                ),
                key: '复制',
                show: true,
                authId: '116',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.financeSettle.name}
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="1736304308"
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

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: { label: '快速查询', name: 'labelValue' },
    fieldProps: { placeholder: '请输入结算方式编码/名称查询' },
  },
  {
    type: 'select',
    formItemProps: { label: '状态过滤', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
];
