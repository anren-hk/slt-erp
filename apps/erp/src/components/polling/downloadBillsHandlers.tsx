import { OperationStatusNotification } from '@/components/biz';
import { type PollingMsgConfig } from '@/store/type';
import { Typography } from '@slt/base-ui';
import Lottie from 'lottie-react';
import loadingLottie from '@/assets/animation/loading-green.json';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { TaskManagementType } from '@slt/utils';
import type { TaskCenterPollingDataItem } from '@slt/services';
import { parseJSON } from '@slt/base-utils';
import { routerMap } from '@/router/routerMap';

type FailListJsonDTO = {
  errorMessage?: string;
  type?: number;
  subType?: number;
};

/**
 * 下载平台账单轮询结果处理器
 */
class DownloadBillsPollingHandler {
  taskType: TaskManagementType;
  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    this.taskType = taskCode;
  }

  private handleDetail = (params?: FailListJsonDTO) => {
    const { type, subType } = params || {};
    if (type && subType) {
      globalResultHandlerRegistry.openTabInstance?.(
        routerMap.platformOriginalBill.route,
        {
          tabSearch: {
            platformType: `${type}`,
            platformSubType: `${subType}`,
            _t: new Date().getTime(), // 用于触发列表更新
          },
        },
      );
    }
  };

  onStart = ({ taskId }: { taskId: string }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          statusText="正在下载账单，请稍后"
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

  onSuccess = (data: TaskCenterPollingDataItem, taskId: string) => {
    // 获取全局contextHolder
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const params = parseJSON<FailListJsonDTO>(data?.extendedParam) || {};
    // 任务轮询完成，显示通知
    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          statusText="账单下载完成"
          {...(params?.type
            ? {
                primaryBtnText: '查看详情',
                handlePrimary: () => {
                  this.handleDetail(params);
                  api?.destroy(taskId);
                },
              }
            : {})}
        />
      ),
    });
  };

  onError = (
    error: unknown,
    taskId: string,
    msgConfig?: PollingMsgConfig,
    data?: TaskCenterPollingDataItem,
  ) => {
    const api = globalResultHandlerRegistry.notificationInstance; // 获取api
    if (!api) {
      return;
    }

    const params = parseJSON<FailListJsonDTO>(data?.extendedParam) || {};
    // 轮询失败时的处理
    api?.open({
      key: taskId,
      className: 'notification-polling-global',
      duration: 0,
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          status="error"
          statusText={data?.failReason || '账单下载失败'}
          {...(params?.type
            ? {
                primaryBtnText: '查看详情',
                handlePrimary: () => {
                  this.handleDetail(params);
                  api?.destroy(taskId);
                },
              }
            : {})}
        />
      ),
    });
  };
}

[
  TaskManagementType.按时间下载支付宝账单,
  TaskManagementType.按时间下载京东账单,
  TaskManagementType.按时间下载拼多多账单,
  TaskManagementType.按时间下载抖音账单,
  TaskManagementType.按时间下载快手账单,
  TaskManagementType.按时间下载微信小店账单,
].forEach((taskCode) => {
  globalResultHandlerRegistry.register(
    new DownloadBillsPollingHandler({ taskCode }),
  );
});
