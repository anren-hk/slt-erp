import type { DemandFeedbackOrigin } from '@slt/utils';

export type BossDemandFeedbackPageQueryParams = {
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
  /** 需求描述 */
  demandDescription?: string;
  /** 需求模块 */
  demandModule?: string;
};

export type BossDemandFeedbackDTO = {
  id?: number;
  /** 需求模块 */
  demandModule?: number[];
  /** 需求模块名称 */
  demandModuleName?: string[];
  /** 需求描述 */
  demandDescription?: string;
  /** 附件 */
  attachments?: string[];
  /** 反馈租户公司名字 */
  tenantName?: string;
  /** 联系人手机号 */
  mobile?: string;
  /** 创建人名称 */
  createUserName?: string;
  /** 创建时间 */
  gmtCreate?: string;
};

export type BossDemandFeedbackAddParams = {
  /** 需求描述 */
  demandDescription?: string;
  /** 联系人手机号 */
  mobile?: string;
  /** 需求模块 */
  demandModule?: string[];
  /** 附件 */
  attachments?: string[];
  /** 反馈来源 1：用户首页反馈 2：后台手动创建 */
  feedbackSource?: DemandFeedbackOrigin;
};
