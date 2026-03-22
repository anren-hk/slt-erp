import type { PollingTask, PollingTaskConfig } from '@/store/type';
import type { YTRequest } from '@slt/net';

/**
 * 轮询处理器接口
 * 定义了处理轮询任务各个阶段的方法
 */
export interface PollingHandler<DTO = any> {
  /**
   * 判断轮询是否成功的逻辑
   * @param response API响应数据
   * @param task 轮询任务配置
   * @returns boolean 是否成功
   */
  isSuccess(response: any, task: PollingTask<DTO>): boolean;

  /**
   * 轮询成功时的处理逻辑
   * @param task 轮询任务
   * @param response API响应数据
   */
  onSuccess(task: PollingTask<DTO>, response: DTO): void;

  /**
   * 轮询失败时的处理逻辑
   * @param task 轮询任务
   * @param error 错误信息
   */
  onError(task: PollingTask<DTO>, error: any): void;

  /**
   * 轮询过程中的回调（可选）
   * @param response API响应数据
   * @param task 轮询任务
   */
  onPolling?(response: DTO, task: PollingTask<DTO>): void;
}

/**
 * 处理器注册表类型
 */
export type PollingHandlerRegistry = Map<string, PollingHandler<any>>;

/**
 * 轮询任务结果类型
 */
export interface PollingTaskResult<DTO = any> {
  /** 任务ID */
  taskId: string;
  /** 任务类型 */
  taskType?: string;
  /** 任务状态 */
  status: 'success' | 'error';
  /** 任务数据 */
  data?: DTO;
  /** 错误信息 */
  error?: any;
  /** 任务配置 */
  config: PollingTaskConfig;
}
