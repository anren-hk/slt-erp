import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import type { PollingMsgConfig } from '@/store/type';
import { Flex, Typography } from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { type TaskCenterPollingDataItem } from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import { OperationStatusNotification } from '../biz/operationStatusNotification/OperationStatusNotification';
import Lottie from 'lottie-react';
import loadingLottie from '@/assets/animation/loading-green.json';
import { routerMap } from '@/router/routerMap';

type TaskExtendedParamDTO = {
  statementId?: string;
  customerName?: string;
};

/**
 * 客户、供应商创建对账单轮询结果处理器
 */
class CreateStatementHandler {
  taskType: TaskManagementType; // 任务类型
  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    this.taskType = taskCode;
  }

  private handleToTransaction = (statementId: string) => {
    let route = '';

    switch (this.taskType) {
      case TaskManagementType.创建客户对账单:
        route = routerMap.clientStatementDetail.route;
        break;
      case TaskManagementType.创建供应商对账单:
        route = routerMap.supplierStatementDetail.route;
        break;
    }

    globalResultHandlerRegistry.openTabInstance?.(route, {
      search: { statementId, ignoreAuth: true },
    });
    // NOTE：暂时不需要销毁
    // api?.destroy();
  };

  onStart = (payload: { taskId: string }) => {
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
          创建对账单
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          showTaskCenter
          statusText="正在创建对账单，请稍后"
          status="polling"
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

    /** 对账单id及客户/供应商名称 */
    const { statementId = '', customerName = '' } =
      parseJSON<TaskExtendedParamDTO>(data?.extendedParam) || {};

    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          创建对账单
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          statusText={`${customerName}的对账单生成完成`}
          primaryBtnText="查看对账单"
          handlePrimary={() => this.handleToTransaction(statementId)}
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
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    api.error({
      message: (
        <Typography.Text className="text-lg font-strong">
          创建对账单
        </Typography.Text>
      ),
      description: (
        <Flex vertical gap={8}>
          <Flex>{data?.failReason || '任务执行过程中发生错误'}</Flex>
        </Flex>
      ),
      placement: 'bottomRight',
    });
  };
}

[
  TaskManagementType.创建客户对账单,
  TaskManagementType.创建供应商对账单,
].forEach((taskCode) => {
  globalResultHandlerRegistry.register(
    new CreateStatementHandler({ taskCode }),
  );
});
