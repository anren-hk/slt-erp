import { atom, useAtom } from 'jotai';
import { useCallback } from 'react';

const taskState = atom({
  taskOpen: false,
  taskType: 1,
  dot: false,
  importTaskNum: 0,
  exportTaskNum: 0,
  otherTaskNum: 0,
});

const totalCountAtom = atom((get) => {
  const state = get(taskState);
  const total = state.importTaskNum + state.exportTaskNum + state.otherTaskNum;
  return Number(total) || 0;
});

enum TaskEnum {
  '导入' = 1,
  '导出' = 2,

  '其他任务' = 3,
}

/**
 * 用于打开任务中心的全局弹框状态hook
 */
export const useUploadDropState = () => {
  const [states, setStates] = useAtom(taskState);
  const [count] = useAtom(totalCountAtom);

  const setTaskState = useCallback(
    (updates: Partial<typeof states>) => {
      setStates((prev) => ({ ...prev, ...updates }));
    },
    [setStates],
  );

  /**直接打开或者关闭任务中心 */
  const openTaskModal = useCallback(
    (taskOpen: boolean) => {
      if (taskOpen) {
        setTaskState({ dot: false });
      }

      setTaskState({ taskOpen });
    },
    [setTaskState],
  );

  /**自定义导出调用设置dot */
  const setDot = useCallback(
    (dot: boolean) => {
      setTaskState({ dot });
    },
    [setTaskState],
  );

  /**设置导入、导出、其他任务数量 */
  const setTaskNum = useCallback(
    (taskNums: {
      importTaskNum?: number;
      exportTaskNum?: number;
      otherTaskNum?: number;
    }) => {
      setTaskState(taskNums);
    },
    [setTaskState],
  );

  /**设置点击模块的值 */
  const setTaskType = useCallback(
    (taskType: number) => {
      setTaskState({ taskType });
    },
    [setTaskState],
  );

  /**跳转打开导入的模块 */
  const openImportType = useCallback(() => {
    setTaskState({ taskOpen: true, taskType: TaskEnum['导入'], dot: false });
  }, [setTaskState]);

  /**跳转打开导出的模块 */
  const openExportType = useCallback(() => {
    setTaskState({ taskOpen: true, taskType: TaskEnum['导出'], dot: false });
  }, [setTaskState]);

  /** 根据打开的类型来决定执行的模块 */
  const handleTaskSuccessByType = useCallback(
    (type: TaskEnum) => {
      if (type === TaskEnum['导入']) {
        openImportType(); // 调用导入模块
      } else {
        openExportType(); // 调用导出模块
      }
    },
    [openImportType, openExportType],
  );

  return {
    taskState: states,
    openTaskModal,
    setDot,
    count,
    setTaskType,
    handleTaskSuccessByType,
    setTaskNum,
  };
};
