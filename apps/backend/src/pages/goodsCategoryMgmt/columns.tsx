/* eslint-disable @typescript-eslint/no-explicit-any */
import type { TableColumnType, TreeDataNodeWithParents } from '@slt/base-ui';
import { TableOperationGroup } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { TableDeleteConfirm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import { EditModal } from './EditModal';

export const getTableColumns = (p: {
  treeData: Array<TreeDataNodeWithParents> | undefined;
  reload: () => Promise<void>;
  mutateDelete: (data: { id: string }) => Promise<NetQueryDataType<boolean>>;
  mutateUpdateCategory: (data: any) => Promise<any>;
}): Array<TableColumnType<CommonRecord>> => {
  const { treeData, reload, mutateDelete, mutateUpdateCategory } = p;

  return [
    {
      title: '类目名称',
      key: 'categoryName',
    },
    {
      title: '上级类目名称',
      key: 'parentName',
    },
    {
      title: '所属类型',
      key: 'goodsTypeName',
    },
    {
      title: '状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
    },
    {
      title: '创建人',
      key: 'createUserName',
    },
    {
      title: '创建时间',
      key: 'gmtCreate',
      width: 'time',
    },
    {
      title: '修改人',
      key: 'modifiedUserName',
    },
    {
      title: '修改时间',
      key: 'gmtModified',
      width: 'time',
    },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    treeData={treeData}
                    reload={reload}
                    mutateUpdateCategory={mutateUpdateCategory}
                  />
                ),
                key: '编辑',
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    onConfirm={() => mutateDelete({ id: record.id })}
                    reload={reload}
                  />
                ),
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

export const searchConfigs: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: { label: '类目名称', name: 'categoryName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'select',
    formItemProps: { label: '状态过滤', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
];
