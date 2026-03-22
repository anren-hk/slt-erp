import type { BillTypeEnum } from '@slt/utils';
import type { CheckResultParams } from '../bill/purchase.interface';
import type { PollingTaskStatusEnum } from '../common.types';

/** 查询任务是否完成，响应结果 */
export type AsyncTaskProgressVO = {
  /** 单据类型 */
  billType: BillTypeEnum;
  /**
   * 单据编号
   */
  billNoList?: string[];
  /**
   * 客户名称
   */
  customerName?: string;
  failReason?: CheckResultParams;
  /**
   * 任务id
   */
  taskId?: string;
  /**
   * 任务状态 1-执行中 2-完成 3-失败
   */
  taskStatus?: PollingTaskStatusEnum;
  /**
   * billId
   */
  billId?: string;
};
