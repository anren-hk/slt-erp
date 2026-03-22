import React, { useMemo } from 'react';
import {
  Flex,
  Typography,
  type TableColumnType,
  ColumnWidth,
} from '@slt/base-ui';
import type {
  IExecuteMigrationStepProps,
  MigrationListItem,
} from './interface';
import { BizTable } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { TaskStatus } from '../../types';

const { Text } = Typography;

const ExecuteMigrationStep: React.FC<IExecuteMigrationStepProps> = ({
  moduleData,
  isAllSuccess = false,
}) => {
  const { openTab } = useOpenTab();
  const columns: TableColumnType<MigrationListItem>[] = useMemo(() => {
    return [
      {
        title: '书链通老产品需要搬移的模块',
        dataIndex: 'oldModule',
        key: 'oldModule',
        width: ColumnWidth.Action,
      },
      {
        title: '搬移到当前系统对应的模块',
        dataIndex: 'newModule',
        key: 'newModule',
        width: 250,
      },
      {
        title: '搬移结果',
        key: 'migrationResult',
        width: ColumnWidth.Action,
        render: (_, record) => {
          if (record.status === TaskStatus.搬移失败) {
            return <Text className="text-error">搬移失败</Text>;
          } else if (record.status === TaskStatus.搬移完成) {
            return (
              <Text>
                搬移完成，
                <Text className="mr-2 text-success">
                  {record?.successNumber || 0}
                </Text>
                条成功，
                <Text className="text-error">{record?.failedNumber || 0}</Text>
                条失败
              </Text>
            );
          } else if (record.status === TaskStatus.等待搬移) {
            return <Text className="text-disabled">等待搬移</Text>;
          } else if (record.status === TaskStatus.搬移中) {
            return <Text className="text-warning">正在搬移中</Text>;
          } else {
            return <Text className="text-disabled">等待搬移</Text>;
          }
        },
      },
      {
        title: '操作',
        key: 'action',
        width: 'common',
        render: (_, record) => {
          if (
            record.status === TaskStatus.搬移失败 ||
            (record.status === TaskStatus.搬移完成 &&
              Number(record?.failedNumber) > 0)
          ) {
            return (
              <Typography.Link
                onClick={() => {
                  openTab(routerMap.dataMigrationFailList.route, {
                    search: {
                      taskId: record?.id,
                      module: record.oldModule,
                    },
                  });
                }}
              >
                查看失败清单
              </Typography.Link>
            );
          }
          return null;
        },
      },
    ];
  }, [openTab]);

  return (
    <Flex vertical className="h-full w-full bg-white pl-xs pr-xs">
      <Text strong className="mb-4 block text-lg">
        {isAllSuccess
          ? '已执行过数据搬移，不支持再次执行，以下为历史搬移明细'
          : ' 正在执行搬移，请等待，以下为各模块的搬移进度'}
      </Text>
      <BizTable<any, any>
        search={false}
        requestConfig={false}
        table={{
          rowSelection: false,
          id: 'execute-migration-table',
          columns: columns,
          dataSource: moduleData,
          rowKey: 'key',
          pagination: false,
          scroll: { y: 800 },
          wrapperClassName: 'border-gray-300 rounded  border-solid',
        }}
      />
    </Flex>
  );
};

export default React.memo(ExecuteMigrationStep);
