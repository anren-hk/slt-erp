import { useCallback, useEffect, useState } from 'react';
import {
  bossTaskImportListByPage,
  type BossTaskImportListByPageDTO,
} from '@slt/services';
import { useActions } from '@/store/system';
import { useUploadDropState } from '@/hooks/useUploadDropState';
import { TaskCenterType } from './UploadList/type';

export const useUploadDropDown = () => {
  const taskId = 'uniqueTaskId';
  const [dataSource, setDataSource] = useState<BossTaskImportListByPageDTO[]>(
    [],
  );

  const { startPolling, clearPollingTask } = useActions();

  const { taskState, openTaskModal, setTaskType, setDot, count } =
    useUploadDropState();
  const {
    taskOpen,
    dot,
    taskType,
    importTaskNum,
    exportTaskNum,
    otherTaskNum,
  } = taskState;
  const taskPolling = useCallback(() => {
    if ((taskType as TaskCenterType) === TaskCenterType.任务中心其他任务) {
      clearPollingTask(taskId);
      return;
    }

    startPolling({
      request: {
        url: bossTaskImportListByPage().url,
        method: 'POST',
      },
      taskId,
      params: { page: 1, pageSize: 5, taskType },
      interval: 1000,
      onPollingCallback: (data) => {
        const { list = [] } = data || {};
        setDataSource(list);
      },
    });
  }, [startPolling, taskType, clearPollingTask]);

  const handleBeforeUnload = useCallback(() => {
    clearPollingTask(taskId);
  }, [clearPollingTask]);

  useEffect(() => {
    if (taskOpen) {
      // 发松请求获取导出/导出list，启动轮询任务
      taskPolling();
    }

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearPollingTask(taskId);
    };
  }, [
    taskOpen,
    taskType,
    startPolling,
    clearPollingTask,
    taskPolling,
    handleBeforeUnload,
  ]);

  const handleTabChange = (tab: string) => {
    setTaskType(Number(tab));
  };

  return {
    dot,
    dataSource,
    taskOpen,
    taskType,
    taskPolling,
    setDot,
    openTaskModal,
    handleTabChange,
    count,
    importTaskNum,
    exportTaskNum,
    otherTaskNum,
  };
};
