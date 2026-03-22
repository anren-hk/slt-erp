import { type BizTableRef } from '@slt/biz-ui';
import { TaskModuleExecStatus } from '@slt/utils';
import { Tag, TypographyV2, type TableColumnType } from '@slt/base-ui';
import { type BossTaskCenterListDTO } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useMemo } from 'react';
import { GlobalPollingTaskEnum } from '@/store/type';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';

import { useAsyncPolling } from '@/hooks/useCreatePolling';

const { Text, Link } = TypographyV2;

import { taskStatusClassMap } from '../types';

// 状态配置
const statusConfig = {
  [TaskModuleExecStatus.执行失败]: {
    text: '执行失败',
    action: '重新执行',
    color: 'error',
  },
  [TaskModuleExecStatus.进行中]: {
    text: '进行中',
    action: '查看结果',
    color: 'warning',
  },
  [TaskModuleExecStatus.已完成]: {
    text: '已完成',
    action: '查看结果',
    color: 'success',
  },
};

export const useTableColumns = (options: {
  tableRef: React.RefObject<BizTableRef<BossTaskCenterListDTO>>;
}) => {
  const { tableRef } = options;
  const { openTab } = useOpenTab();
  const { handleGetResultPolling, handleReExecPolling } = useAsyncPolling();
  const columns: TableColumnType<BossTaskCenterListDTO>[] = useMemo(
    () => [
      {
        width: 'action',
        title: '任务标题',
        dataIndex: 'taskTitleName',
        key: 'taskTitleName',
      },
      {
        width: 'action',
        title: '任务模块',
        dataIndex: 'taskModuleName',
        key: 'taskModuleName',
      },
      {
        title: '任务状态',
        dataIndex: 'taskStatus',
        key: 'taskStatus',
        width: 'action',
        render: (_, record) => {
          const status = record.taskStatus ?? TaskModuleExecStatus.进行中;
          const text = TaskModuleExecStatus[status];
          if (!text) {
            return <Text>任务准备中</Text>;
          }

          return <Tag color={taskStatusClassMap[status]}>{text}</Tag>;
        },
      },
      {
        width: 'time',
        title: '开始时间',
        dataIndex: 'startTime',
        key: 'startTime',
      },

      {
        width: 'time',
        title: '完成时间',
        dataIndex: 'endTime',
        key: 'endTime',
      },
      {
        width: 'action',
        title: '操作',
        key: 'operation',
        fixed: 'right',
        needExport: false,
        render: (_, record) => {
          return (
            <Link
              onClick={() => {
                if (record?.taskStatus === TaskModuleExecStatus.执行失败) {
                  void handleReExecPolling(record?.id, true);
                  tableRef?.current?.reload();
                } else {
                  void handleGetResultPolling({
                    id: record?.id,
                    taskStatus: record?.taskStatus,
                  });
                }

                //直接根据当前任务进度调用注册中心弹窗
              }}
            >
              {statusConfig?.[record.taskStatus]?.action}
            </Link>
          );
        },
      },
    ],
    [],
  );

  return {
    columns,
  } as const;
};
