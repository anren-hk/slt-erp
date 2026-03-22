import { atom, useAtom } from 'jotai';

const taskState = atom({
  taskOpen: false,
  taskType: 1,
  dot: false,
});

enum TaskEnum {
  '导入' = 1,
  '导出' = 2,
}

/**
 * 用于打开任务中心的全局弹框状态hook
 */
export const useUploadDropState = () => {
  const [states, setStates] = useAtom(taskState);

  const setTaskState = (updates: Partial<typeof states>) => {
    setStates((prev) => ({ ...prev, ...updates }));
  };

  /**直接打开或者关闭任务中心 */
  const openTaskModal = (taskOpen: boolean) => {
    if (taskOpen) {
      setTaskState({ dot: false });
    }

    setTaskState({ taskOpen });
  };

  /**自定义导出调用设置dot */
  const setDot = (dot: boolean) => {
    setTaskState({ dot });
  };

  /**设置点击模块的值 */
  const setTaskType = (taskType: number) => {
    setTaskState({ taskType });
  };

  /**跳转打开导入的模块 */
  const openImportType = () => {
    setTaskState({ taskOpen: true, taskType: TaskEnum['导入'], dot: false });
  };

  /**跳转打开导出的模块 */
  const openExportType = () => {
    setTaskState({ taskOpen: true, taskType: TaskEnum['导出'], dot: false });
  };

  /**根据打开的类型来决定执行的模块 */
  const handleTaskSuccessByType = (type: TaskEnum) => {
    if (type === TaskEnum['导入']) {
      openImportType(); // 调用导入模块
    } else {
      openExportType(); // 调用导出模块
    }
  };
  return {
    taskState: states,
    openTaskModal,
    setDot,
    setTaskType,
    handleTaskSuccessByType,
  };
};
