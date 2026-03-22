import loadingLottie from '@/assets/animation/loading-green.json';
import { OperationStatusNotification } from '@/components/biz';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { Typography } from '@slt/base-ui';
import type { TaskCenterPollingDataItem } from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import Lottie from 'lottie-react';

/**
 * 下载平台账单轮询结果处理器
 */
class DeleteBillsPollingHandler {
  taskType: TaskManagementType;
  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    this.taskType = taskCode;
  }

  onStart = ({ taskId }: { taskId: string }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    api?.open({
      key: taskId,
      style: { width: 350 },
      placement: 'bottomRight',
      message: '提示',
      duration: null,
      description: (
        <OperationStatusNotification
          statusText="正在删除账单，请稍后"
          defaultBtnText="关闭"
          handleDefault={() => api?.destroy()}
          customPollingIcon={
            <Lottie
              loop
              animationData={loadingLottie}
              style={{ width: 56, height: 56 }}
            />
          }
          status="polling"
        />
      ),
    });
  };

  onSuccess = (data: { task: { errorMessage?: string } }, taskId: string) => {
    // 获取全局contextHolder
    const api = globalResultHandlerRegistry.notificationInstance;

    // 任务轮询完成，显示通知
    api?.open({
      key: taskId,
      style: { width: 350 },
      placement: 'bottomRight',
      message: '提示',
      duration: null,
      description: (
        <OperationStatusNotification
          statusText="账单删除完成"
          primaryBtnText="关闭"
          status="success"
        />
      ),
    });
  };

  onError = (params: {
    taskType: TaskManagementType;
    error: string;
    taskId: string;
    data: TaskCenterPollingDataItem;
  }) => {
    const { taskId } = params;
    const api = globalResultHandlerRegistry.notificationInstance; // 获取api

    // 轮询失败时的处理
    api?.open({
      key: taskId,
      className: '!pb-base',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      duration: 0,
      description: (
        <OperationStatusNotification
          statusText="账单删除失败"
          defaultBtnText="关闭"
          status="error"
        />
      ),
      placement: 'bottomRight',
    });
  };
}

globalResultHandlerRegistry.register(
  new DeleteBillsPollingHandler({ taskCode: TaskManagementType.账单删除 }),
);
