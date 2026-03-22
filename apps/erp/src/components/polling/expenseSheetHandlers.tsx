import { Flex, Typography } from '@slt/base-ui';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { type PollingMsgConfig } from '@/store/type';
import { type TaskCenterPollingDataItem } from '@slt/services';
import { OperationStatusNotification } from '@/components/biz';
import Lottie from 'lottie-react';
import savingLottie from '@/assets/animation/cunchunzhong.json';
import loadingLottie from '@/assets/animation/loading-green.json';
import { TaskManagementType } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

type TaskExtendedParamDTO = {
  /** 费用单id */
  billId?: string;
  /** 费用单号 */
  billNo?: string;
};

/**
 * 费用单保存、费用单删除轮询结果处理器
 */
class ExpenseSheetHandlers {
  taskType: TaskManagementType; // 任务类型
  operateText: string; // 操作类型
  isSave: boolean; // 是否为费用单保存

  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    /** 是否为费用单保存操作 */
    const saveOperate = taskCode === TaskManagementType.费用单保存;
    this.operateText = saveOperate ? '保存' : '删除';
    this.isSave = saveOperate;
    this.taskType = taskCode;
  }

  private toBillListPage = (billNo?: string) => {
    globalResultHandlerRegistry.openTabInstance?.('/expenseSheetList', {
      tabSearch: { labelValue: billNo },
    });
  };

  onStart = (payload: { taskId: string }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const { taskId } = payload;
    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          费用单{this.operateText}
        </Typography.Text>
      ),
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <OperationStatusNotification
          showTaskCenter
          status="polling"
          statusText={`正在${this.operateText}费用单，请稍后`}
          primaryBtnText="关闭"
          customPollingIcon={
            <Lottie
              animationData={this.isSave ? savingLottie : loadingLottie}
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
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const { extendedParam = '' } = data;
    const { billNo } = parseJSON<TaskExtendedParamDTO>(extendedParam) || {};
    api?.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          费用单{this.operateText}
        </Typography.Text>
      ),
      description: (
        <OperationStatusNotification
          statusText={`费用单${this.operateText}成功`}
          {...(this.isSave
            ? {
                primaryBtnText: '查看费用单',
                handlePrimary: () => this.toBillListPage(billNo),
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

    api?.error({
      key: taskId,
      duration: 0,
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          费用单{this.operateText}
        </Typography.Text>
      ),
      description: (
        <Flex vertical gap={8}>
          <Flex>{data?.failReason || '任务执行过程中发生错误'}</Flex>
        </Flex>
      ),
    });
  };
}

// 注册处理器
[TaskManagementType.费用单保存, TaskManagementType.费用单删除].forEach(
  (taskCode) => {
    globalResultHandlerRegistry.register(
      new ExpenseSheetHandlers({ taskCode }),
    );
  },
);
