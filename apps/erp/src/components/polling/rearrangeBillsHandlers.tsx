import { OperationStatusNotification } from '@/components/biz';
import { type PollingMsgConfig } from '@/store/type';
import { Flex, Typography } from '@slt/base-ui';
import Lottie from 'lottie-react';
import loadingLottie from '@/assets/animation/loading-green.json';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import type { TaskCenterPollingDataItem } from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';
import { routerMap } from '@/router/routerMap';

export type ExtendedParamDTO = {
  type?: number;
  subType?: number;
};

/**
 * 账单处理规则-重新整理账单-轮询处理器
 */
class RearrangeBillsPollingHandler {
  taskType = TaskManagementType.重新整理账单;

  private handleDetail = (params?: ExtendedParamDTO) => {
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

  onStart = (payload: { taskId: string; data?: TaskCenterPollingDataItem }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const { taskId } = payload;
    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          重新整理账单
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          showTaskCenter
          status="polling"
          statusText="正在重新整理，请稍后"
          primaryBtnText="关闭"
          customPollingIcon={
            <Lottie
              animationData={loadingLottie}
              style={{ width: 56, height: 56 }}
            />
          }
          handlePrimary={() => {
            globalResultHandlerRegistry.markDismissed(taskId);
            api?.destroy(taskId);
          }}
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

    const params = parseJSON<ExtendedParamDTO>(data?.extendedParam) || {};
    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          重新整理账单
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          statusText="重新整理完成"
          primaryBtnText="查看详情"
          handlePrimary={() => {
            this.handleDetail(params);
            api?.destroy(taskId);
          }}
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

    // 轮询失败时的处理
    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          重新整理账单
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          status="error"
          statusText={data?.failReason || '任务执行过程中发生错误'}
        />
      ),
    });
  };
}

// 注册处理器
export const rearrangeBillsPollingHandler = new RearrangeBillsPollingHandler();

globalResultHandlerRegistry.register(rearrangeBillsPollingHandler);
