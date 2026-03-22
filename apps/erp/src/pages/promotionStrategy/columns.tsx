import type { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, TableDeleteConfirm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  PromotionStrategyType,
  type BatchOperationResultVO,
} from '@slt/services';
import { PLACEHOLDER, SystemLogType } from '@slt/utils';
import type { ReactNode } from 'react';

export const getTableColumns = (p: {
  openTab: ReturnType<typeof useOpenTab>['openTab'];
  reload: () => void;
  mutatePromotionStrategyDelete: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<BatchOperationResultVO>>;
}): Array<TableColumnType<CommonRecord>> => {
  const { openTab, reload, mutatePromotionStrategyDelete } = p;

  return [
    { title: '规则名称', key: 'name', width: 'time' },
    { title: '开始时间', key: 'startTime', width: 'time' },
    { title: '结束时间', key: 'endTime', width: 'time' },
    {
      title: '规则类型',
      key: 'type',
      width: 'time',
      render: (value): ReactNode => {
        switch (value) {
          case PromotionStrategyType['指定商品打包促销价']: {
            return '指定商品打包促销价';
          }
          default: {
            return PLACEHOLDER;
          }
        }
      },
    },
    {
      title: '生效状态',
      key: 'enable',
      render: (isEnable): string => {
        return isEnable ? '启用' : '停用';
      },
    },
    { title: '备注', key: 'description', width: 'remark' },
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
                  <Typography.Link
                    authId="153"
                    onClick={() => {
                      openTab(routerMap.promotionStrategyEdit.route, {
                        search: { id: String(record.id) },
                      });
                    }}
                  >
                    编辑
                  </Typography.Link>
                ),
                authId: '153',
                key: '编辑',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    authId="152"
                    onClick={() => {
                      openTab(routerMap.promotionStrategyCopy.route, {
                        search: { id: String(record.id) },
                      });
                    }}
                  >
                    复制
                  </Typography.Link>
                ),
                authId: '152',
                key: '复制',
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    authId="154"
                    batchResult={false}
                    getTableColumns={() => [
                      { title: '失败数据', dataIndex: 'strategyName' },
                      { title: '失败原因', dataIndex: 'errorMessage' },
                    ]}
                    onConfirm={() =>
                      mutatePromotionStrategyDelete({
                        ids: String(record.id),
                      }) as Promise<any>
                    }
                    reload={reload}
                    singleMsgField="errorMessage"
                  />
                ),
                authId: '154',
                key: '删除',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    id={record.id}
                    operateModule={routerMap.promotionStrategy.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742376858"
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
