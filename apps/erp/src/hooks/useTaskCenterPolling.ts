import { useEffect } from 'react';

import { useQuery } from '@slt/net-query';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { TaskModuleExecStatus } from '@slt/utils';
import { useUploadDropState } from './useUploadDropState';
import {
  bossTaskOtherAsyncPolling,
  type TaskCenterPollingDataItem,
} from '@slt/services';

/**
 * 统一轮询任务中心的 Hook（登录后启用）
 */
export const useTaskCenterPolling = (opts: {
  userId?: number;
  interval?: number;
}) => {
  const { userId, interval = 5000 } = opts;
  const { setTaskNum } = useUploadDropState();

  const { data: pollingResData } = useQuery(bossTaskOtherAsyncPolling(), {
    queryOptions: {
      enabled: !!userId,
      refetchInterval: interval,
      refetchIntervalInBackground: true,
    },
  });

  useEffect(() => {
    if (!pollingResData) {
      return;
    }

    const { importTaskNum, exportTaskNum, otherTaskNum, resultList } =
      pollingResData;

    //更新数量
    setTaskNum({
      importTaskNum,
      exportTaskNum,
      otherTaskNum,
    });
    //进行中的任务列表
    let ongoing: TaskCenterPollingDataItem[] =
      resultList?.filter((t) => t.taskStatus === TaskModuleExecStatus.进行中) ??
      [];
    //第一次完成的任务列表
    let firstCompleted: TaskCenterPollingDataItem[] =
      resultList?.filter(
        (t) =>
          t.taskStatus === TaskModuleExecStatus.已完成 ||
          t.taskStatus === TaskModuleExecStatus.执行失败,
      ) ?? [];

    if (!resultList || resultList.length === 0) {
      ongoing = [];
      firstCompleted = [];
    }

    // 仅在本会话已启动的任务上静默更新进度，避免刷新后自动弹窗
    if (ongoing.length > 0) {
      for (const t of ongoing) {
        const id = t.id;
        if (!id) {
          continue;
        }

        const reg = globalResultHandlerRegistry;
        if (reg.isStarted(id)) {
          reg.updateProgress(t.taskCode, id, {
            total: t.processTotalNum ?? 0,
            success: t.processSuccessNum ?? 0,
            fail: t?.processFailNum ?? 0,
            ...t,
          });
        }
      }
    }

    if (firstCompleted.length > 0) {
      for (const t of firstCompleted) {
        if (t.taskStatus === TaskModuleExecStatus.已完成) {
          globalResultHandlerRegistry.handleSuccess(t.taskCode, t, t.id);
        } else {
          globalResultHandlerRegistry.handleError({
            taskType: t.taskCode,
            error: '任务执行失败',
            taskId: t.id,
            data: t,
          });
        }
      }
    }
  }, [pollingResData, setTaskNum]);
};
