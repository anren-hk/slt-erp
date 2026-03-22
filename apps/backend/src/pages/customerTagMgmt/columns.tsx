import { TableOperationGroup, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { TableDeleteConfirm, type QueryFormListItem } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type { BasicTagSaveParams, BasicTagType } from '@slt/services';
import { EditModal } from './EditModal';

export const getTableColumns = (p: {
  tagType: BasicTagType;
  reload: () => Promise<void>;
  mutateTagSave: (
    params: BasicTagSaveParams,
  ) => Promise<NetQueryDataType<boolean>>;
  mutateTagBatchDelete: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<boolean>>;
}): Array<TableColumnType<CommonRecord>> => {
  const { tagType, reload, mutateTagSave, mutateTagBatchDelete } = p;

  return [
    { title: '标签名称', key: 'tagName', width: 'action' },
    {
      title: '状态',
      key: 'enable',
      width: 'common',
      render: (enable) => (enable ? '启用' : '停用'),
    },
    { title: '创建人', key: 'createUserName', width: 'remark' },
    { title: '创建时间', key: 'gmtCreate', width: 'time' },
    { title: '修改人', key: 'modifiedUserName', width: 'remark' },
    { title: '修改时间', key: 'gmtModified', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      width: 'remark',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    tagType={tagType}
                    reload={reload}
                    mutateTagSave={mutateTagSave}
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
                      return mutateTagBatchDelete({ ids: `${record.id}` });
                    }}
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

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '标签名称',
      name: 'tagName',
    },
  },
];
