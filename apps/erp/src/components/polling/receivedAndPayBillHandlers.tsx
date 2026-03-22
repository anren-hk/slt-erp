import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { Flex, Typography } from '@slt/base-ui';
import type {
  CheckResultParams,
  TaskCenterPollingDataItem,
} from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import { OperationStatusNotification } from '../biz/operationStatusNotification/OperationStatusNotification';
import Lottie from 'lottie-react';
import loadingLottie from '@/assets/animation/loading-green.json';
import { parseJSON } from '@slt/base-utils';
import type { PollingMsgConfig } from '@/store/type';

type TaskExtendedParamDTO = {
  billNoList?: string;
  customerName?: string;
};

/** 收付款单异步任务处理
 * @description 只有收付款单【保存、修改、按单结算】操作在使用；已支持【删除、审核】操作但未使用
 */
export class ReceivedAndPayBillHandler {
  taskType: TaskManagementType; // 任务类型
  billType: string = ''; // 单据类型(收款单、付款单)
  route: string = ''; // 收付款单列表页路由
  constructor({ taskCode }: { taskCode: TaskManagementType }) {
    this.taskType = taskCode;
    switch (taskCode) {
      case TaskManagementType.收款单保存:
      case TaskManagementType.收款单修改:
      case TaskManagementType.收款单按单结算:
      case TaskManagementType.收款单删除:
      case TaskManagementType.收款单审核:
        this.billType = '收款单';
        this.route = '/receivedBill';
        break;
      case TaskManagementType.付款单保存:
      case TaskManagementType.付款单修改:
      case TaskManagementType.付款单按单结算:
      case TaskManagementType.付款单删除:
      case TaskManagementType.付款单审核:
        this.billType = '付款单';
        this.route = '/payBillList';
        break;
    }
  }

  private getBillOperateText = (processing?: boolean) => {
    const typeText = this.billType;
    switch (this.taskType) {
      case TaskManagementType.收款单保存:
      case TaskManagementType.付款单保存:
      case TaskManagementType.收款单修改:
      case TaskManagementType.付款单修改:
        return {
          title: `${typeText}保存`,
          status: processing ? `保存${typeText}` : `${typeText}生成`,
        };
      case TaskManagementType.收款单按单结算:
      case TaskManagementType.付款单按单结算:
        return {
          title: `${typeText}按单结算`,
          status: processing ? `保存${typeText}` : `${typeText}生成`,
        };
      case TaskManagementType.收款单删除:
      case TaskManagementType.付款单删除:
        return {
          title: `${typeText}删除`,
          status: processing ? `删除${typeText}` : `${typeText}删除`,
        };
      case TaskManagementType.收款单审核:
      case TaskManagementType.付款单审核:
        return {
          title: `${typeText}审核`,
          status: processing ? `审核${typeText}` : `${typeText}审核`,
        };
      default:
        return {
          title: '',
          status: '',
        };
    }
  };

  private toBillListPage = (billNoList?: string[]) => {
    globalResultHandlerRegistry.openTabInstance?.(this.route, {
      tabSearch: { billNoList, onlyTabSearch: true },
    });
  };

  onStart = (payload: { taskId: string; data?: TaskCenterPollingDataItem }) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const { taskId } = payload;
    const operateText = this.getBillOperateText(true);
    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      message: (
        <Typography.Text className="text-lg font-strong">
          {operateText.title}
        </Typography.Text>
      ),
      placement: 'bottomRight',
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <OperationStatusNotification
          showTaskCenter
          status="polling"
          statusText={`正在${operateText.status}，请稍后`}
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
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    /** 单据操作失败原因 */
    const failReason = parseJSON<CheckResultParams>(data?.failReason);
    /** 单据单号及客户/供应商名称 */
    const { billNoList: billNoListStr = '', customerName = '' } =
      parseJSON<TaskExtendedParamDTO>(data?.extendedParam) || {};
    /** 接口返回的billNoList转义了两次，需单独解析 */
    const billNoList = parseJSON<string[]>(billNoListStr) || [];
    const operateText = this.getBillOperateText();

    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      placement: 'bottomRight',
      message: (
        <Typography.Text className="text-lg font-strong">
          {operateText.title}
        </Typography.Text>
      ),
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <OperationStatusNotification
          statusText={`${customerName}的${operateText.status}成功`}
          {...([
            TaskManagementType.收款单删除,
            TaskManagementType.付款单删除,
          ].includes(this.taskType)
            ? {}
            : {
                // 收付款单保存、修改、按单结算、审核成功后，支持点击查看单据跳转列表页
                primaryBtnText: '查看单据',
                failedReasonData: failReason?.limitedResultList
                  ? failReason
                  : undefined,
                handlePrimary: () => this.toBillListPage(billNoList),
              })}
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

    const operateText = this.getBillOperateText();
    /** 单据操作失败原因 */
    const failReason = (parseJSON(data?.failReason) || {}) as CheckResultParams;
    /** 单据单号及客户/供应商名称 */
    const { billNoList: billNoListStr = '', customerName = '' } =
      parseJSON<TaskExtendedParamDTO>(data?.extendedParam) || {};
    /** 接口返回的billNoList转义了两次，需单独解析 */
    const billNoList = parseJSON<string[]>(billNoListStr) || [];
    const hasBillNoList = billNoList.length > 0;

    const showErrorMessage = () => {
      const { limitedResultList = [] } = failReason || {};
      if (limitedResultList.length) {
        return (
          <Flex vertical gap={8}>
            {limitedResultList.map((v, index) => (
              <Typography.Text key={index} className="w-full">
                {index + 1}、{v.errorData.errorMsg}
              </Typography.Text>
            ))}
          </Flex>
        );
      }
    };

    switch (this.taskType) {
      case TaskManagementType.收款单保存:
      case TaskManagementType.付款单保存:
      case TaskManagementType.收款单修改:
      case TaskManagementType.付款单修改:
      case TaskManagementType.收款单按单结算:
      case TaskManagementType.付款单按单结算:
        api?.open({
          key: taskId,
          duration: 0,
          placement: 'bottomRight',
          message: (
            <Typography.Text className="text-lg font-strong">
              {operateText.title}
            </Typography.Text>
          ),
          description: (
            <OperationStatusNotification
              {...(hasBillNoList
                ? {
                    status: 'success',
                    statusText: `${customerName}的${operateText.status}成功，但存在以下异常，会造成财务及对账问题，请删除该单重新生成`,
                    primaryBtnText: '查看单据',
                    errorMessage: showErrorMessage(),
                    handlePrimary: () => this.toBillListPage(billNoList),
                  }
                : {
                    status: 'error',
                    statusText: `${customerName}的${operateText.status}失败，请重新做单`,
                    primaryBtnText: '查看失败原因',
                    failedReasonData: failReason,
                  })}
            />
          ),
        });
        break;
      case TaskManagementType.收款单删除:
      case TaskManagementType.付款单删除:
        api?.open({
          key: taskId,
          duration: 0,
          placement: 'bottomRight',
          message: (
            <Typography.Text className="text-lg font-strong">
              {operateText.title}
            </Typography.Text>
          ),
          description: (
            <OperationStatusNotification
              status="error"
              statusText={`${customerName}的${operateText.status}失败`}
              defaultBtnText="查看失败原因"
              failedReasonData={failReason}
              {...(billNoList.length
                ? {
                    primaryBtnText: '查看单据',
                    handlePrimary: () => {
                      this.toBillListPage(billNoList);
                    },
                  }
                : {})}
            />
          ),
        });
        break;
      case TaskManagementType.收款单审核:
      case TaskManagementType.付款单审核:
        api?.open({
          key: taskId,
          duration: 0,
          placement: 'bottomRight',
          message: (
            <Typography.Text className="text-lg font-strong">
              {operateText.title}
            </Typography.Text>
          ),
          description: (
            <OperationStatusNotification
              status="error"
              {...(hasBillNoList
                ? {
                    statusText: `${customerName}的${operateText.status}失败，但存在以下异常，会造成财务及对账问题，请删除该单重新生成`,
                    primaryBtnText: '查看单据',
                    errorMessage: showErrorMessage(),
                    handlePrimary: () => this.toBillListPage(billNoList),
                  }
                : {
                    statusText: `${customerName}的${operateText.status}失败，请重新审核`,
                    primaryBtnText: '查看失败原因',
                    failedReasonData: failReason,
                  })}
            />
          ),
        });
        break;
      default:
        break;
    }
  };
}

[
  TaskManagementType.收款单保存,
  TaskManagementType.付款单保存,
  TaskManagementType.收款单修改,
  TaskManagementType.付款单修改,
  TaskManagementType.收款单按单结算,
  TaskManagementType.付款单按单结算,
  TaskManagementType.收款单删除,
  TaskManagementType.付款单删除,
  TaskManagementType.收款单审核,
  TaskManagementType.付款单审核,
].forEach((taskCode) => {
  globalResultHandlerRegistry.register(
    new ReceivedAndPayBillHandler({ taskCode }),
  );
});
