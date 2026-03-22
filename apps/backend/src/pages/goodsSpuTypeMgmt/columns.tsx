import type { TableColumnType } from '@slt/base-ui';
import { Flex, TableOperationGroup, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { TableDeleteConfirm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { ReactElement } from 'react';
import { EditModal } from './EditModal';

export const deleleModalContent: ReactElement = (
  <Flex vertical>
    <Typography.Text>是否确认删除所选数据</Typography.Text>
    <Typography.Text type="secondary">
      注：被商品使用过的数据不支持删除，将自动过滤该部分数据
    </Typography.Text>
  </Flex>
);

export const getTableColumns = (p: {
  reload: () => Promise<void>;
  mutateGoodsSpuTypeBatchDelete: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<boolean>>;
  mutateGoodsSpuTypeSave: (data: {
    id?: number;
    name: string;
  }) => Promise<NetQueryDataType<boolean>>;
}): Array<TableColumnType<CommonRecord>> => {
  const { reload, mutateGoodsSpuTypeBatchDelete, mutateGoodsSpuTypeSave } = p;

  return [
    { title: '商品类型名称', key: 'name', width: 'remark' },
    {
      title: '状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
    },
    { title: '创建人', key: 'createUserName' },
    { title: '创建时间', key: 'gmtCreate', width: 'time' },
    { title: '修改人', key: 'modifiedUserName' },
    { title: '修改时间', key: 'gmtModified', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      width: 'action',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    reload={reload}
                    mutateGoodsSpuTypeSave={mutateGoodsSpuTypeSave}
                  />
                ),
                key: '编辑',
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    onConfirm={() => {
                      return mutateGoodsSpuTypeBatchDelete({
                        ids: `${record.id}`,
                      });
                    }}
                    reload={reload}
                    content={deleleModalContent}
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
    formItemProps: { label: '快捷查询', name: 'name' },
    fieldProps: { placeholder: '请输入商品类型名称查询' },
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
