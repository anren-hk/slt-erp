import {
  type GlobalPollingTaskEnum,
  type PollingMsgConfig,
} from '@/store/type';
import { type ModalFuncProps } from '@slt/base-ui';
import type { TaskManagementType } from '@slt/utils';
import { TaskModuleExecStatus } from '@slt/utils';

type TaskType = GlobalPollingTaskEnum | TaskManagementType;

// 自定义结果处理器接口
interface CustomResultHandler {
  taskType: TaskType;

  onStart?: (payload: {
    taskId: string;
    data?: any;
    msgConfig?: PollingMsgConfig;
  }) => void;
  onSuccess: (data: any, taskId: string, msgConfig?: PollingMsgConfig) => void;
  onError: (
    error: any,
    taskId: string,
    msgConfig?: PollingMsgConfig,
    data?: any,
  ) => void;
}

// 从antd导入Modal相关类型
export interface ModalStaticFunctions {
  info: (props: any) => void;
  success: (props: any) => void;
  error: (props: any) => void;
  warning: (props: any) => void;
  confirm: (props: ModalFuncProps) => {
    destroy: () => void;
    update: (configUpdate: any) => void;
  };
}

export interface NotificationInstance {
  success: (props: any) => void;
  error: (props: any) => void;
  info: (props: any) => void;
  warning: (props: any) => void;
  open: (props: any) => void;
  destroy(key?: React.Key): void;
}

/***
 * 全局结果处理器注册中心
 * 支持静态方式调起的modal或者Notification使用context
 * 支持全局事件发布与消费
 */

class GlobalResultHandlerRegistry {
  //处理器映射
  private handlers = new Map<TaskType, CustomResultHandler>();
  private contextHolder: React.ReactNode | null = null;
  private modalContextHolder: React.ReactNode | null = null;
  private modal: ModalStaticFunctions | null = null;
  private notificationApi: NotificationInstance | null = null;
  private openTab: OpenTab | undefined = undefined;
  // 业务方手动已开始的任务集合
  private startedTaskIds = new Set<string>();
  // 已关闭的未完成任务集合
  private dismissedTaskIds = new Set<string>();

  register(handler: CustomResultHandler) {
    this.handlers.set(handler.taskType, handler);
  }

  unregister(taskType: TaskType) {
    this.handlers.delete(taskType);
  }

  handleStart<T>(payload: {
    taskType?: GlobalPollingTaskEnum;
    taskCode: TaskManagementType;
    taskId: string;
    data?: T;
    force?: boolean;
    msgConfig?: PollingMsgConfig;
  }) {
    const { taskType, taskCode, taskId, data, force, msgConfig } = payload;
    const hasCloseTask = this.dismissedTaskIds.has(taskId);
    const hasStarted = this.startedTaskIds.has(taskId);
    const handler = this.handlers.get(taskCode || taskType);
    if (force && handler?.onStart) {
      handler.onStart({ taskId, data, msgConfig });
      this.startedTaskIds.add(taskId);
    }
    //如果用户已经开始了这个任务就更新进度
    if (hasStarted) {
      this.updateProgress(taskType || taskCode, taskId, data);
    }

    if (handler?.onStart && !hasCloseTask && !hasStarted) {
      try {
        handler.onStart({ taskId, data, msgConfig });
        this.startedTaskIds.add(taskId);
      } catch (e) {
        console.error('handler.onStart error', e);
      }
    }
  }

  handleSuccess<T>(
    taskType: TaskType,
    data: T,
    taskId: string,
    msgConfig?: PollingMsgConfig,
  ) {
    const handler = this.handlers.get(taskType);
    if (handler) {
      handler.onSuccess(data, taskId, msgConfig);
    }

    //清理任务
    this.startedTaskIds.delete(taskId);
    this.dismissedTaskIds.delete(taskId);
  }

  handleError<T>({
    taskType,
    error,
    taskId,
    msgConfig,
    data,
  }: {
    taskType: TaskType;
    error: any;
    taskId: string;
    msgConfig?: PollingMsgConfig;
    data?: T;
  }) {
    const handler = this.handlers.get(taskType);
    if (handler) {
      handler.onError(error, taskId, msgConfig, data);
    }
  }

  getHandler(taskType: TaskType): CustomResultHandler | undefined {
    return this.handlers.get(taskType);
  }

  setContextHolder(
    contextHolder: React.ReactNode | null,
    modalContextHolder: React.ReactNode | null,
    modal: ModalStaticFunctions | null,
    notificationApi: NotificationInstance | null,
    //TODO 这里需要支持更加灵活的工具扩展
    openTab: OpenTab,
  ) {
    this.contextHolder = contextHolder;
    this.modalContextHolder = modalContextHolder;
    this.modal = modal;
    this.notificationApi = notificationApi;
    this.openTab = openTab;
  }

  get contextHolderNode() {
    return this.contextHolder;
  }

  //上下文持有者
  get modalContextHolderNode() {
    return this.modalContextHolder;
  }

  //弹窗
  get modalInstance() {
    return this.modal;
  }

  //通知
  get notificationInstance() {
    return this.notificationApi;
  }
  get openTabInstance() {
    return this.openTab;
  }

  // mark a task as dismissed (user closed notification)
  markDismissed(taskId: string) {
    this.dismissedTaskIds.add(taskId);
  }

  // clear dismissed mark (e.g., task restarted)
  clearDismissed(taskId: string) {
    this.dismissedTaskIds.delete(taskId);
  }

  isDismissed(taskId: string) {
    return this.dismissedTaskIds.has(taskId);
  }

  isStarted(taskId: string) {
    return this.startedTaskIds.has(taskId);
  }

  clearStarted(taskId: string) {
    this.startedTaskIds.delete(taskId);
  }

  // 对打开的started任务进行更新进度等
  updateProgress(taskType: TaskType, taskId: string, data?: unknown) {
    const hasClosed = this.dismissedTaskIds.has(taskId);
    const started = this.startedTaskIds.has(taskId);

    const handler = this.handlers.get(taskType);
    if (handler?.onStart && started && !hasClosed) {
      handler.onStart({ taskId, data });
    }
  }

  handleResult<T>({
    taskType,
    data,
    taskId,
    taskStatus,
  }: {
    taskType: TaskType;
    data: T;
    taskId: string;
    taskStatus?: TaskModuleExecStatus;
  }) {
    //判断当前这个任务是什么任务
    const handler = this.handlers.get(taskType);
    if (handler) {
      if (taskStatus === TaskModuleExecStatus.进行中 && handler?.onStart) {
        this.dismissedTaskIds.delete(taskId);
        handler?.onStart({
          taskId,
          data,
        });
      } else {
        handler.onSuccess(data, taskId);
      }
    }
  }
}

export const globalResultHandlerRegistry = new GlobalResultHandlerRegistry();
