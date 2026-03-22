import type { Dayjs } from 'dayjs';

/** 策略表单字段类型定义 */
export interface StrategyFormType {
  /** 策略类型 1-系统自动 2-异常通知 */
  type?: string;

  bizSubType?: number;

  /** 策略名称 */
  strategyName: string;

  /** 生效时间 */
  activeTime: {
    startTime: string;
    endTime: string;
    noExpiration?: boolean; // 是否永久有效
  };

  /** 店铺ID列表 */
  shopIds: string[];

  /** 单笔退款上限(元) */
  singleRefundLimit: number;

  /** 退款原因列表 */
  refundReason?: string[];

  /** 收货状态 [4-全部收货, 5-部分收货] */
  receiveStatus: number[];

  /** 是否同意免责声明 */
  disclaimer: boolean;

  id?: string; // 策略ID, 用于编辑时传递
}

/** 表单提交时的参数类型 */
/** 表单提交时的参数类型 */
export interface StrategySubmitParams
  extends Omit<StrategyFormType, 'activeTime' | 'bizSubType'> {
  /** 策略ID */
  id?: string;

  /** 业务类型 固定为1 */
  bizType: 1;

  /** 业务子类型 */
  bizSubType: number | null;

  /** 生效开始时间 */
  activeTimeStart: string | null;

  /** 生效结束时间 */
  activeTimeEnd: string | null;

  /** 生效类型 1-永久有效 2-固定时间段 */
  activeType: 1 | 2;

  /** 条件列表 */
  conditionRequestList: Array<{
    /** 条件代码 */
    conditionCode: string;
    /** 条件值 */
    conditionValue: any[];
    /** 匹配类型 */
    matchType: string;
  }>;
}
