/**
 * 统计卡片组件接口定义
 */
export interface StatisticsCardProps {
  /** 卡片类型：covered-已覆盖售后，uncovered-未覆盖售后 */
  type?: 'covered' | 'uncovered';
  /** 售后单数量 */
  orderCount?: number | string;
  /** 售后金额 */
  orderAmount?: number | string;
  /** 售后单占比 */
  orderRatio?: number | string;
  /** 自定义类名 */
  className?: string;
  /** 自定义样式 */
  style?: React.CSSProperties;
}
