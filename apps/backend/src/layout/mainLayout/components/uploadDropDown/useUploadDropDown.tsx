import { useCallback, useEffect, useRef, useState } from 'react';
import {
  bossTaskImportListByPage,
  type BossTaskImportListByPageDTO,
} from '@slt/services';
import { useUploadDropState } from '@/hooks/useUploadDropState';
import { useMutation } from '@slt/net-query';

export const useUploadDropDown = () => {
  const [dataSource, setDataSource] = useState<BossTaskImportListByPageDTO[]>(
    [],
  );

  const { taskState, openTaskModal, setTaskType, setDot } =
    useUploadDropState();
  const { taskOpen, dot, taskType } = taskState;

  const intervalRef = useRef<number | null>(null);
  const { mutate: mutateBossTaskImportListByPage } = useMutation(
    bossTaskImportListByPage,
  );

  const taskPolling = useCallback(async () => {
    const res = await mutateBossTaskImportListByPage({
      page: 1,
      pageSize: 5,
      taskType,
    });

    if (res.success) {
      setDataSource(res.data?.list || []);
    }
  }, [mutateBossTaskImportListByPage, taskType]);

  useEffect(() => {
    if (taskOpen) {
      taskPolling();
      intervalRef.current = setInterval(taskPolling, 2000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current); // 清除旧的定时器
        intervalRef.current = null;
      }
    }

    // 清理 interval
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [taskOpen, taskPolling]); // 依赖 reload 确保在 reload 变化时重新设置 interval

  const handleTabChange = (tab: string) => {
    setTaskType(Number(tab));
  };

  return {
    dot,
    dataSource,
    taskOpen,
    taskType,
    setDot,
    openTaskModal,
    handleTabChange,
  };
};
