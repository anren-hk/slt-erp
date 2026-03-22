import { EditFinanceProjectModal } from '@/components/biz';
import { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { enumTransformMap } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { OperationLogModal, TableDeleteConfirm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  CostItemCreationSource,
  enumToOptions,
  SystemLogType,
} from '@slt/utils';
import { useFinanceProjectContext } from './contexts';

export const useTableColumns = (p: {
  reload: () => Promise<void>;
  mutateFinanceProjectDelete: (data: {
    id: string;
  }) => Promise<NetQueryDataType<boolean>>;
  handleToDetailLedger: (record: CommonRecord) => void;
}): Array<TableColumnType<CommonRecord>> => {
  const { reload, mutateFinanceProjectDelete, handleToDetailLedger } = p;

  const { projectType } = useFinanceProjectContext();

  const deleteAuthId =
    projectType === FinanceProjectType['收入项目'] ? '97' : '104';
  const addAuthId =
    projectType === FinanceProjectType['收入项目'] ? '95' : '102';
  const editAuthId =
    projectType === FinanceProjectType['收入项目'] ? '96' : '103';
  const detailAuthId =
    projectType === FinanceProjectType['收入项目'] ? '2114' : '2115';

  return [
    {
      title: `${enumTransformMap(FinanceProjectType)[projectType]}编码`,
      key: 'projectNo',
    },
    {
      title: `${enumTransformMap(FinanceProjectType)[projectType]}名称`,
      key: 'projectName',
    },
    {
      title: '所属分类',
      key: 'projectCategoryName',
      render: (_, record) => {
        return record.projectCategoryName ?? '全部分类';
      },
    },
    {
      title: '状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
    },
    ...(projectType === FinanceProjectType.收入项目
      ? [
          {
            title: '创建来源',
            key: 'preset',
            render: (preset) => {
              return preset ? '系统预置' : '手工创建';
            },
          },
        ]
      : [
          {
            title: '创建来源',
            key: 'sourceType',
            render: (_, record) => {
              return CostItemCreationSource[Number(record?.sourceType)];
            },
          },
        ]),
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: 'action',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditFinanceProjectModal
                    projectType={projectType}
                    record={record}
                    reload={reload}
                    isCopy={false}
                  />
                ),
                key: '编辑',
                show: true,
                authId: editAuthId,
              },
              {
                label: (
                  <Typography.Link onClick={() => handleToDetailLedger(record)}>
                    明细账本
                  </Typography.Link>
                ),
                key: '明细账本',
                authId: detailAuthId,
                show: true,
              },
              {
                label: (
                  <EditFinanceProjectModal
                    projectType={projectType}
                    record={record}
                    reload={reload}
                    isCopy
                  />
                ),
                key: '复制',
                authId: addAuthId,
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    onConfirm={() =>
                      mutateFinanceProjectDelete({ id: `${record.id}` })
                    }
                    reload={reload}
                  />
                ),
                key: '删除',
                authId: deleteAuthId,
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={
                      projectType === FinanceProjectType['收入项目']
                        ? routerMap.financeIncome.name
                        : routerMap.financeFee.name
                    }
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="1736304287"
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

export const searchConfigs = (projectType: FinanceProjectType) => [
  {
    type: 'input',
    formItemProps: { label: '快速查询', name: 'labelValue' },
    fieldProps: { placeholder: '请输入项目编号/名称查询' },
  },
  {
    type: 'select',
    formItemProps: { label: '状态', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
  ...(projectType === FinanceProjectType.费用项目
    ? [
        {
          type: 'select',

          formItemProps: {
            label: '创建来源',
            name: 'sourceTypeList',
          },
          fieldProps: {
            mode: 'multiple',
            options: enumToOptions(CostItemCreationSource),
          },
        },
      ]
    : []),
];
