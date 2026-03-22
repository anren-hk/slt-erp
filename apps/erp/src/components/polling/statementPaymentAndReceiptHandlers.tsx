import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { Flex, Typography } from '@slt/base-ui';
import { type PollingMsgConfig } from '@/store/type';
import {
  type CheckResultParams,
  type TaskCenterPollingDataItem,
} from '@slt/services';
import { OperationStatusNotification } from '@/components/biz';
import loadingLottie from '@/assets/animation/loading-green.json';
import Lottie from 'lottie-react';
import { TaskManagementType } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

type TaskExtendedParamDTO = {
  billNoList?: string;
  customerName?: string;
};

/**
 * 客户对账/对账单/对账单详情去收款，供应商对账/对账单/对账单详情去付款，轮询结果处理器
 */
class StatementPaymentAndReceiptHandler {
  taskType: TaskManagementType; // 任务类型
  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    this.taskType = taskCode;
  }

  private getOperateInfo = () => {
    switch (this.taskType) {
      case TaskManagementType.在客户对账发起收款:
      case TaskManagementType.在客户对账单列表发起收款:
      case TaskManagementType.在客户对账单详情发起收款:
        return {
          title: `对账${this.taskType === TaskManagementType.在客户对账发起收款 ? '' : '单'}`,
          operate: '收款',
          route: '/receivedBill',
        };
      case TaskManagementType.在供应商对账发起付款:
      case TaskManagementType.在供应商对账单列表发起付款:
      case TaskManagementType.在供应商对账单详情发起付款:
        return {
          title: `对账${this.taskType === TaskManagementType.在供应商对账发起付款 ? '' : '单'}`,
          operate: '付款',
          route: '/payBillList',
        };
    }
  };

  private toBillListPage = (billNoList?: string[]) => {
    const { route = '' } = this.getOperateInfo() || {};
    globalResultHandlerRegistry.openTabInstance?.(route, {
      tabSearch: { billNoList },
    });
  };

  onStart = (payload: { taskId: string; data?: TaskCenterPollingDataItem }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const { taskId } = payload;
    const { operate = '' } = this.getOperateInfo() || {};
    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      message: (
        <Typography.Text className="text-lg font-strong">
          {operate}
        </Typography.Text>
      ),
      placement: 'bottomRight',
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <OperationStatusNotification
          showTaskCenter
          status="polling"
          statusText={`正在${operate}，请稍后`}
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

    const { operate = '', title = '' } = this.getOperateInfo() || {};

    const { billNoList: billNoListStr = '', customerName = '' } =
      parseJSON<TaskExtendedParamDTO>(data?.extendedParam) || {};
    /** 接口返回的billNoList转义了两次，需单独解析 */
    const billNoList = parseJSON<string[]>(billNoListStr) || [];

    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          {operate}
        </Typography.Text>
      ),
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <OperationStatusNotification
          status="success"
          statusText={`${customerName}的${title}${operate}完成`}
          primaryBtnText="查看单据"
          handlePrimary={() => this.toBillListPage(billNoList)}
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

    const { operate = '', title = '' } = this.getOperateInfo() || {};
    const { billNoList: billNoListStr = '', customerName = '' } =
      parseJSON<TaskExtendedParamDTO>(data?.extendedParam) || {};
    /** 接口返回的billNoList转义了两次，需单独解析 */
    const billNoList = parseJSON<string[]>(billNoListStr) || [];
    const failReason = parseJSON<CheckResultParams>(data?.failReason);

    if (!billNoList.length && !!failReason) {
      // 无收付款单单号且存在失败原因
      api.open({
        key: taskId,
        duration: 0,
        className: 'notification-polling-global',
        placement: 'bottomRight',
        message: (
          <Typography.Text className="text-lg font-strong">
            {operate}
          </Typography.Text>
        ),
        onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
        description: (
          <OperationStatusNotification
            status="error"
            statusText={`${customerName}的${title}${operate}失败，请重新${operate}`}
            primaryBtnText="查看失败原因"
            failedReasonData={failReason}
          />
        ),
      });
    } else if (billNoList.length > 0) {
      // 已生成收付款单但存在失败数据
      const { limitedResultList = [] } = failReason || {};
      api.open({
        key: taskId,
        duration: 0,
        className: 'notification-polling-global',
        placement: 'bottomRight',
        message: (
          <Typography.Text className="text-lg font-strong">
            {operate}
          </Typography.Text>
        ),
        onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
        description: (
          <OperationStatusNotification
            status="success"
            statusText={`${customerName}的${operate}单生成成功，但存在以下异常，会造成财务及对账问题，请删除该单重新生成`}
            primaryBtnText="查看单据"
            handlePrimary={() => this.toBillListPage(billNoList)}
            errorMessage={
              <Flex vertical gap={8}>
                {limitedResultList.map((v, index) => (
                  <Typography.Text key={index} className="w-full">
                    {index + 1}、{v.errorData.errorMsg}
                  </Typography.Text>
                ))}
              </Flex>
            }
          />
        ),
      });
    } else {
      api?.error({
        key: taskId,
        duration: 0,
        placement: 'bottomRight',
        message: (
          <Typography.Text className="text-lg font-strong">
            {operate}任务失败
          </Typography.Text>
        ),
        description: (
          <Flex vertical gap={8}>
            <Flex>任务执行过程中发生错误</Flex>
          </Flex>
        ),
      });
    }
  };
}

// 注册处理器
[
  TaskManagementType.在客户对账发起收款,
  TaskManagementType.在客户对账单列表发起收款,
  TaskManagementType.在客户对账单详情发起收款,
  TaskManagementType.在供应商对账发起付款,
  TaskManagementType.在供应商对账单列表发起付款,
  TaskManagementType.在供应商对账单详情发起付款,
].forEach((taskCode) => {
  globalResultHandlerRegistry.register(
    new StatementPaymentAndReceiptHandler({ taskCode }),
  );
});
