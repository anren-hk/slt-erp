import { isNil } from 'lodash-es';
import { create, type StateCreator } from 'zustand';
import { persist } from 'zustand/middleware';

export const BASIC_MANUAL_CALC_TASK_KEY = 'manual_calculate_cost_task_info';

export type ManualCalcTaskInfoDTO = {
  /** 任务序列号 */
  seq: string;
  /** 核算任务总数 */
  totalTaskNum: number;
  /** 已完成核算的任务数 */
  completeTaskNum: number;
  /** 百分比进度 */
  progress: number;
  /** 创建任务的账号userId */
  userId: number;
  /** 创建任务的账号名称 */
  showName: string;
};

export type ManualCalcCostTaskInfoDTO = {
  tenantId: number;
  info?: ManualCalcTaskInfoDTO;
};

type CostTaskStoreDTO = {
  taskInfo: ManualCalcCostTaskInfoDTO[];
  setTaskInfo: (info?: ManualCalcCostTaskInfoDTO[]) => void;
  startManualCalcTaskPolling: (
    currentTenantId: number,
    requestFn: () => Promise<number | undefined>,
    onSuccess?: () => void,
  ) => void;
  stopManualCalcTaskPolling: () => void;
};

let taskPollingInterval: ReturnType<typeof setInterval> | null = null;

const createManualCalculateCostTaskSlice: StateCreator<
  CostTaskStoreDTO,
  [['zustand/persist', unknown]],
  [],
  CostTaskStoreDTO
> = (set) => ({
  taskInfo: [],

  setTaskInfo: (info) => {
    set(() => ({ taskInfo: info }));
  },

  startManualCalcTaskPolling: (
    currentTenantId: number,
    requestFn: () => Promise<number | undefined>,
    onSuccess?: () => void,
  ) => {
    if (taskPollingInterval) {
      clearInterval(taskPollingInterval);
    }

    const onPolling = async () => {
      try {
        const currentCompleteTaskNum = await requestFn();
        if (isNil(currentCompleteTaskNum) || currentCompleteTaskNum < 0) {
          set(() => ({ taskInfo: [] }));
          clearInterval(taskPollingInterval!);
          taskPollingInterval = null;
          return;
        }

        set((state) => {
          const { taskInfo = [] } = state || {};
          const currentTaskIdx = taskInfo.findIndex(
            (item) => item.tenantId === currentTenantId,
          );
          const currentTaskInfo =
            currentTaskIdx > -1 ? taskInfo[currentTaskIdx] : undefined;
          if (currentTaskInfo) {
            // 当前登录租户对应的任务信息
            const {
              totalTaskNum = 0,
              seq = '',
              userId = 0,
              showName = '',
            } = currentTaskInfo?.info || {};

            // 已完成的任务数 >= 总任务数，需要结束轮询
            const isFinished = currentCompleteTaskNum >= totalTaskNum;
            const newTaskInfo = taskInfo.reduce(
              (total: ManualCalcCostTaskInfoDTO[], item, index) => {
                if (index === currentTaskIdx) {
                  if (!isFinished) {
                    // 任务未完成则更新进度，任务完成则在核算任务列表里清掉当前信息
                    total.push({
                      ...item,
                      info: {
                        seq,
                        userId,
                        showName,
                        totalTaskNum,
                        completeTaskNum: currentCompleteTaskNum,
                        progress: Math.round(
                          (currentCompleteTaskNum / totalTaskNum) * 100,
                        ),
                      },
                    });
                  }
                } else {
                  total.push(item);
                }

                return total;
              },
              [],
            );
            if (isFinished) {
              // 任务已完成
              clearInterval(taskPollingInterval!);
              onSuccess?.();
            }

            return {
              ...state,
              taskInfo: newTaskInfo,
            };
          } else {
            return state;
          }
        });
      } catch (error) {
        set(() => ({ taskInfo: [] }));
        clearInterval(taskPollingInterval!);
        taskPollingInterval = null;
      }
    };

    onPolling();
    taskPollingInterval = setInterval(onPolling, 3000);
  },

  stopManualCalcTaskPolling: () => {
    if (taskPollingInterval) {
      clearInterval(taskPollingInterval);
      taskPollingInterval = null;
    }
  },
});

export const useManualCalculateCostTaskStore = create<CostTaskStoreDTO>()(
  persist(
    (...args) => ({
      ...createManualCalculateCostTaskSlice(...args),
    }),
    {
      name: BASIC_MANUAL_CALC_TASK_KEY,
      partialize: (state) => ({ taskInfo: state.taskInfo }),
    },
  ),
);
