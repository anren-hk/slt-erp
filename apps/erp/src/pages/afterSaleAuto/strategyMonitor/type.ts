import type { Dayjs } from 'dayjs';

/**
 * 策略监控表单字段类型定义
 */
export interface StrategyMonitorFormType {
  /** 策略ID */
  strategyId?: string | number;

  /**
   * 统计时间范围
   * 默认近7天 [startDate, endDate]
   */
  strategyRangeDate?: [Dayjs, Dayjs];
  statisticsTimeStart?: string;
  statisticsTimeEnd?: string;
}
