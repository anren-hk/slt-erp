declare global {
  interface Window {
    pollingIntervals?: { [taskId: string]: number };
  }
}

import type { StateCreator } from 'zustand';
import type {
  PollingState,
  PollingActions,
  GlobalStore,
  SuccessCondition,
  PollingMsgConfig,
} from './type';
import { GlobalPollingTaskEnum } from './type';
import type { YTRequest } from '@slt/net';
import { Flex, notification } from '@slt/base-ui';
import { net } from '@slt/net';
import { enableMapSet } from 'immer';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { isNil } from 'lodash-es';

enableMapSet();

/***
 * @module: 轮询使用
 * @description: 用于创建一个全局轮询，可实现持久化通知等能力,包括关闭浏览器重新打开级别的自动恢复，非当前页面的全局通知等
 * 如果后续需要对轮询任务进行统一管理也可以新增一些全局状态进行管控
 * @description: 该方案仅针对全局轮询，页面级轮询推荐使用react-query本身提供的轮询能力，目前useQuery可支持
 */

export const createPollingSlice: StateCreator<
  GlobalStore,
  [['zustand/immer', never]],
  [],
  PollingState & { actions: PollingActions }
> = (set, get) => {
  return {
    pollingTasks: [],
    actions: {
      checkPollingTask: () => {
        // 清除所有id不是string任务
        set((state) => {
          state.pollingTasks.forEach((task) => {
            if (typeof task.taskId !== 'string') {
              const intervalId = window.pollingIntervals?.[task.taskId];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[task.taskId];
              }
            }
          });
          state.pollingTasks = state.pollingTasks.filter(
            (task) => task.taskId === 'string',
          );
        });
      },
      restorePollingTask: () => {
        const state = get();
        // 检查状态是否已恢复且用户信息已初始化

        if (state.pollingTasks?.length && state.userInfo) {
          get()?.actions?.checkPollingTask();
          const currentUserId = `${state.userInfo?.userId}`;
          if (currentUserId) {
            state.pollingTasks.forEach((task) => {
              // 只恢复当前 userId 的任务
              const taskUserId = task.config?.params
                ?.currentTaskUserId as string;
              if (
                task.status === 'polling' &&
                (taskUserId === currentUserId ||
                  String(taskUserId) === String(currentUserId))
              ) {
                const {
                  config: { request, params, interval, msgConfig, taskType },
                  successCondition,
                } = task;
                state.actions.startPolling({
                  request: request
                    ? {
                        url: (request as any).api ?? (request as any).url,
                        method: request.method,
                      }
                    : null,
                  successCondition,
                  params,
                  interval,
                  taskId: task.taskId,
                  msgConfig,
                  taskType,
                });
              }
            });
          }
        }
      },
      clearPollingTask: (taskIdToClear?: string) => {
        set((state) => {
          if (taskIdToClear) {
            // 清除特定任务
            const taskIndex = state.pollingTasks.findIndex(
              (t) => t.taskId === taskIdToClear,
            );
            if (taskIndex !== -1) {
              const intervalId = window.pollingIntervals?.[taskIdToClear];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[taskIdToClear];
              }

              state.pollingTasks.splice(taskIndex, 1);
            }
          } else {
            // 清除所有任务
            state.pollingTasks.forEach((task) => {
              const intervalId = window.pollingIntervals?.[task.taskId];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[task.taskId];
              }
            });
            state.pollingTasks = []; // 清空数组
          }
        });
      },
      startPolling: ({
        request = null,
        taskId = '',
        params = {},
        interval = 3000,
        msgConfig,
        onPollingCallback = undefined,
        successCondition = [
          {
            field: 'data',
            value: 3,
          },
          {
            field: 'data',
            value: 4,
          },
        ],
        persist = false,
        userId,
        taskType = GlobalPollingTaskEnum.DATAMOVE,
        isFirstExec = false,
      }: {
        request: YTRequest<any> | null;
        taskId: string;
        params: Record<string, any>;
        interval?: number;
        successCondition?: SuccessCondition[];
        msgConfig?: PollingMsgConfig;
        onPollingCallback?: (data: any) => void | undefined;
        persist?: boolean;
        userId?: string;
        taskType?: GlobalPollingTaskEnum;
        isFirstExec?: boolean;
      }) => {
        const currentUserId = get().userInfo?.userId;
        const mergedParams = {
          ...params,
          currentTaskUserId: userId || currentUserId,
        };

        // 找到现有任务并停止
        const existingTaskIndex = get().pollingTasks.findIndex(
          (t) => t.taskId === taskId,
        );
        if (existingTaskIndex !== -1) {
          const intervalId = window.pollingIntervals?.[taskId];
          if (intervalId) {
            clearInterval(intervalId);
            delete window.pollingIntervals?.[taskId]; // 清除定时器引用
          }

          // 从数组中移除旧任务
          set((state) => {
            state.pollingTasks.splice(existingTaskIndex, 1); // 移除旧任务
          });
        }

        get()?.actions?.checkPollingTask();
        // 创建新的轮询任务
        const task = {
          taskId,
          taskType,
          status: 'polling' as const,
          error: null,
          result: null,
          successCondition: successCondition,
          config: {
            request,
            params: mergedParams,
            interval,
            msgConfig,
            persist,
            userId: userId || currentUserId,
            taskType,
          },
        };

        // 更新 store 状态，只更新 pollingTasks 数组
        set((state) => {
          state.pollingTasks.push(task as any); // 添加到数组
        });

        const executePolling = async () => {
          try {
            // 处理请求参数
            let requestConfig: {
              url: string;
              method: 'get' | 'GET' | 'post' | 'POST' | undefined;
              data?: any;
            } = {
              url: '',
              method: 'GET',
            };
            if (request) {
              requestConfig = {
                url: request.url,
                method: request.method || 'GET',
                data: mergedParams,
              };
            }

            const response = await net.fetch(requestConfig);
            if (response.success && isFirstExec) {
              globalResultHandlerRegistry?.handleStart({
                taskType: taskType,
                taskId: taskId,
                data: response?.data,
              });
            }

            // 从当前状态中找到任务
            const currentTask = get().pollingTasks.find(
              (t) => t.taskId === taskId,
            );
            if (!currentTask) {
              // 任务可能已被清除或停止
              return;
            }

            // 如果当前任务没有配置成功条件，则使用默认成功条件
            const conditions = currentTask.successCondition;
            let isSuccess = false;
            if (response.success && onPollingCallback) {
              onPollingCallback(response.data);
            }

            if (Array.isArray(conditions) && conditions.length > 0) {
              isSuccess = conditions.some((cond) => {
                const fieldParts = cond.field.split('.');
                let val: any = response;
                for (const part of fieldParts) {
                  if (val && typeof val === 'object') {
                    val = val[part as keyof typeof val];
                  } else {
                    val = undefined;
                    break;
                  }
                }
                return val === cond.value;
              });
            }

            if (isNil(response?.data)) {
              set((state) => {
                const taskToUpdate: any = state.pollingTasks.find(
                  (t) => t.taskId === taskId,
                );
                if (taskToUpdate) {
                  taskToUpdate.status = 'success';
                  taskToUpdate.result = response.data;
                }

                const taskIndexToRemove = state.pollingTasks.findIndex(
                  (t) => t.taskId === taskId,
                );
                if (taskIndexToRemove !== -1) {
                  state.pollingTasks.splice(taskIndexToRemove, 1);
                }
              });
              const intervalId = window.pollingIntervals?.[taskId];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[taskId];
              }
            }

            if (isSuccess) {
              // 更新 store 状态
              set((state) => {
                const taskToUpdate: any = state.pollingTasks.find(
                  (t) => t.taskId === taskId,
                );
                if (taskToUpdate) {
                  taskToUpdate.status = 'success';
                  taskToUpdate.result = response.data;
                }

                const taskIndexToRemove = state.pollingTasks.findIndex(
                  (t) => t.taskId === taskId,
                );
                if (taskIndexToRemove !== -1) {
                  state.pollingTasks.splice(taskIndexToRemove, 1);
                }
              });

              // 清除定时器
              const intervalId = window.pollingIntervals?.[taskId];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[taskId];
              }

              globalResultHandlerRegistry.handleSuccess(
                taskType,
                response?.data,
                taskId,
                msgConfig,
              );
            }

            if (!response.success && taskId) {
              if (typeof taskId === 'string') {
                //停止当前轮询
                get().actions.clearPollingTask(taskId);
              } else {
                get()?.actions?.checkPollingTask();
              }
            }
          } catch (error: any) {
            // 更新 store 状态
            set((state) => {
              const taskToUpdate = state.pollingTasks.find(
                (t) => t.taskId === taskId,
              );
              if (taskToUpdate) {
                taskToUpdate.status = 'error';
                taskToUpdate.error = '未知错误';
              }
            });

            // 清除定时器
            const intervalId = window.pollingIntervals?.[taskId];
            if (intervalId) {
              clearInterval(intervalId);
              delete window.pollingIntervals?.[taskId];
            }

            globalResultHandlerRegistry.handleError({
              taskType,
              error,
              taskId,
              msgConfig,
            });
          }
        };

        // 立即执行一次
        executePolling();
        // 设置定时器
        const intervalId = setInterval(executePolling, interval);
        if (!window.pollingIntervals) {
          window.pollingIntervals = {};
        }

        window.pollingIntervals[taskId] = intervalId;
      },

      stopPolling: (taskIdToStop?: string) => {
        set((state) => {
          if (taskIdToStop) {
            // 停止特定任务
            const taskIndex = state.pollingTasks.findIndex(
              (t) => t.taskId === taskIdToStop,
            );
            if (taskIndex !== -1) {
              const intervalId = window.pollingIntervals?.[taskIdToStop];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[taskIdToStop];
              }

              state.pollingTasks.splice(taskIndex, 1); // 从数组中移除
            }
          } else {
            // 停止所有任务
            state.pollingTasks.forEach((task) => {
              const intervalId = window.pollingIntervals?.[task.taskId];
              if (intervalId) {
                clearInterval(intervalId);
                delete window.pollingIntervals?.[task.taskId];
              }
            });
            state.pollingTasks = []; // 清空数组
          }
        });
      },
    },
  };
};
