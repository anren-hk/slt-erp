/***
 * 用于创建轮询
 */
import { msgWarn } from '@slt/base-ui';
import type { TaskManagementType, TaskModuleExecStatus } from '@slt/utils';
import { useCallback } from 'react';
import { useMutation } from '@slt/net-query';
import {
  bossTaskCreateAsyncTask,
  bossTaskReExecuteAsyncTask,
  bossTaskGetAsyncTaskDetail,
} from '@slt/services';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import type { GlobalPollingTaskEnum, PollingMsgConfig } from '@/store/type';
import { isNil } from 'lodash-es';

export type IProps<T extends Record<string, any> = Record<string, any>> = {
  taskType?: GlobalPollingTaskEnum;
  /**
   * 异步任务类型
   * @TaskManagementType
   * @description 新接入异步任务时前端需要根据后端维护的异步任务类型维护好前端对应的枚举
   */
  taskCode: TaskManagementType;
  /**
   * 各个异步业务自己的入参
   * @description 传递对象即可，会自动序列化
   */
  condition?: T;
  /**
   * 是否需要打开轮询开始的通知弹窗
   * @default true
   */
  isOpenStart?: boolean;
  /** 额外配置 */
  msgConfig?: PollingMsgConfig;
  /** 已创建的异步任务id */
  taskId?: string;
};

export const useAsyncPolling = () => {
  const { mutate: getBossTaskCreateAsyncTask, isMutating: isCreating } =
    useMutation(bossTaskCreateAsyncTask);
  const { mutate: retryBossTaskReExecuteAsyncTask, isMutating: isRetrying } =
    useMutation(bossTaskReExecuteAsyncTask);
  const { mutate: getBossTaskGetAsyncTaskDetail, isMutating: isGetting } =
    useMutation(bossTaskGetAsyncTaskDetail);

  //创建异步轮询
  const handleCreatePolling = useCallback(
    async (props: IProps) => {
      const { taskType, taskCode, condition, isOpenStart, msgConfig, taskId } =
        props;

      if (isNil(taskId)) {
        const res = await getBossTaskCreateAsyncTask({
          taskCode,
          condition: condition,
        });
        if (res.success && isOpenStart && res.data) {
          globalResultHandlerRegistry.handleStart({
            taskType,
            taskCode,
            msgConfig,
            taskId: res?.data?.id,
            data: res.data,
          });
        }
      } else {
        // 已有异步任务的taskId，无需再次创建任务
        if (isOpenStart) {
          globalResultHandlerRegistry.handleStart({
            taskType,
            taskCode,
            msgConfig,
            taskId,
          });
        }
      }
    },
    [getBossTaskCreateAsyncTask],
  );

  //重新执行异步轮询
  const handleReExecPolling = useCallback(
    async (id: string, isOpenStart?: boolean) => {
      const res = await retryBossTaskReExecuteAsyncTask({
        id,
      });
      if (res.success && isOpenStart && res.data) {
        globalResultHandlerRegistry.handleStart({
          taskCode: res.data?.taskCode,
          taskId: res?.data?.id,
          data: res.data,
          force: true,
        });
      }
    },
    [retryBossTaskReExecuteAsyncTask],
  );

  /***
   * 获取异步轮询结果并弹窗
   * @param {string} taskId
   *
   *
   * */
  const handleGetResultPolling = useCallback(
    async (param: {
      //异步任务ID,必填
      id: string;
      //当前异步任务状态
      taskStatus: TaskModuleExecStatus;
    }) => {
      const { id, taskStatus } = param;
      const res = await getBossTaskGetAsyncTaskDetail({
        id,
      });
      if (res.success && res.data) {
        globalResultHandlerRegistry.handleResult({
          taskType: res.data?.taskCode,
          taskId: res?.data?.id,
          taskStatus,
          data: res.data,
        });
      } else {
        msgWarn(res.message || '获取结果失败');
      }
    },
    [getBossTaskGetAsyncTaskDetail],
  );

  return {
    handleCreatePolling,
    handleReExecPolling,
    handleGetResultPolling,
    isCreating,
    isRetrying,
    isGetting,
  };
};
