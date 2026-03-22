import type { TaskManagementType } from '@slt/utils';
import { TaskModuleExecStatus } from '@slt/utils';
import {
  globalResultHandlerRegistry,
  type NotificationInstance,
} from '@/layout/mainLayout/components/globalPolling/registry';
import type { PollingMsgConfig } from '@/store/type';
import type { TaskCenterPollingDataItem } from '@slt/services';
import { Typography, Flex } from '@slt/base-ui';

import { PollingNotification } from '@/components/biz/pollingNotification';
import type { PollingNotificationProps } from '@/components/biz/pollingNotification';
import dayjs from 'dayjs';

/****
 * 异步任务处理器基类
 *
 * 功能说明：
 * 1. 提供异步任务的基础处理能力，包括任务开始、成功、失败等生命周期管理
 * 2. 支持自定义通知展示，包括进度条、状态、自定义插槽等
 * 3. 提供任务状态管理和通知关闭功能
 *
 * 使用说明：
 * 1. 继承此类并实现以下抽象方法：
 *    - taskType: 任务类型标识也就是我们系统中对应的任务类型 { TaskManagementType }
 *    - title: 任务标题,也就是通知上面组件最上面那个title
 *    - renderFooter: 自定义底部按钮组, 返回一个ReactNode数组
 *       - 这里需要注意根据任务判断展示不同按钮
 *    - updateModalProps: 更新任务中心弹窗内容
 * 2. 可选重写方法：
 *    - buildNotificationSlots: 自定义通知内容插槽
 *    - getNotificationStatus: 获取通知状态
 *
 * 注意事项：
 * 1. 任务状态通过 TaskModuleExecStatus 枚举管理
 * 2. 通知实例通过 globalResultHandlerRegistry 获取
 * 3. 组件属性通过 PollingNotificationProps 接口定义
 */

abstract class BasePollingHandler {
  protected abstract readonly taskType: TaskManagementType;
  protected abstract title: string;
  protected abstract renderFooter: (
    data?: TaskCenterPollingDataItem,
    status?: TaskModuleExecStatus,
    api?: NotificationInstance,
  ) => Array<React.ReactNode> | undefined;
  protected componentsProps: PollingNotificationProps = {
    total: 0,
    success: 0,
    fail: 0,
    showProgress: false,
    showDownloadGif: true,
    successDownloadText: '商品总数',
    showTaskCenter: false,
  };

  //关闭通知
  protected handleNotificationCancel = (
    taskId: string,
    api: NotificationInstance,
  ) => {
    globalResultHandlerRegistry.markDismissed(taskId);
    api?.destroy(taskId);
  };

  //打开通知
  protected openNotification = (
    taskId: string,
    data?: TaskCenterPollingDataItem,
    status?: TaskModuleExecStatus,
    width?: number,
  ) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    const footer = this.renderFooter(data, data?.taskStatus, api);
    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      message: (
        <Typography.Text className="text-lg font-strong">
          {this.title}
        </Typography.Text>
      ),
      style: { width: 400 },
      placement: 'bottomRight',
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <PollingNotification
          key={`pollingNotification-${taskId}-${dayjs().valueOf()}`}
          {...this.componentsProps}
          status={status ?? this.getNotificationStatus(data)}
          slot={this.buildNotificationSlots(data)}
          actionButtons={footer ?? undefined}
          onCancel={() => this.handleNotificationCancel(taskId, api)}
        />
      ),
    });
  };

  //当前通知状态
  protected getNotificationStatus = (data?: TaskCenterPollingDataItem) =>
    data?.taskStatus;
  // 构建通知内容插槽
  protected buildNotificationSlots = (
    data?: TaskCenterPollingDataItem,
  ): Array<{
    position: 'top' | 'bottom';
    children: React.ReactNode;
  }> => [];
  //更新任务中心props内容
  abstract updateModalProps(data?: TaskCenterPollingDataItem): void;
  //任务开始
  onStart = (payload: { taskId: string; data?: TaskCenterPollingDataItem }) => {
    const { taskId, data } = payload;
    this.updateModalProps(data);
    this.openNotification(taskId, data);
  };

  //任务成功
  onSuccess = (data: TaskCenterPollingDataItem, taskId: string) => {
    this.updateModalProps(data);
    this.openNotification(taskId, data, TaskModuleExecStatus.已完成);
  };

  //任务失败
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

    this.updateModalProps(data);
    this.openNotification(taskId, data, TaskModuleExecStatus.执行失败);
  };
}

export default BasePollingHandler;
