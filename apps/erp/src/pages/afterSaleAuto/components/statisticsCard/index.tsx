import React from 'react';
import {
  Flex,
  Typography,
  Tooltip,
  QuestionCircleOutlined,
  IconFont,
} from '@slt/base-ui';
import useStyles from './styles';
import type { StatisticsCardProps } from './interface';

/**
 * 售后自动化统计卡片组件
 */
const StatisticsCard: React.FC<StatisticsCardProps> = ({
  type = 'covered',
  orderCount = '-',
  orderAmount = '-',
  orderRatio = '-',
  className,
  style,
}) => {
  const { styles } = useStyles();

  // 根据类型设置不同的标题和图标颜色
  const isCovered = type === 'covered';
  const title = isCovered ? '已覆盖售后' : '未覆盖售后';
  const iconColor = isCovered ? '#1677FF' : '#FA8C16';
  const bgClass = isCovered ? styles.coveredHeaderBg : styles.uncoveredHeaderBg;
  const tooltipTextCount = isCovered
    ? '选定时间内，自动化策略已覆盖的售后单量总和，包含退款，退货退款和换货售后单'
    : '选定时间内，自动化策略未覆盖的售后单量总和，包含退款，退货退款和换货售后单';
  const tooltipTextAmount = isCovered
    ? '选定时间内，自动化策略已覆盖的售后单量总金额。包含退款、退货退款'
    : '选定时间内，自动化策略未覆盖的售后单金额总和，包含退款、退货退款';
  const labelPrefix = isCovered ? '已覆盖' : '未覆盖';

  return (
    <div
      className={`${styles.statisticsCardWrapper} ${className}`}
      style={style}
    >
      {/* 头部区域 */}
      <div className={`${styles.headerWrapper} ${bgClass}`}>
        <span className={styles.headerTitle}>{title}</span>
        <span className={styles.headerRatio}>
          {labelPrefix}售后单占比：{orderRatio}
          {Number(orderRatio) >= 0 ? '%' : ''}
        </span>
      </div>

      {/* 内容区域 */}
      <div className={styles.contentWrapper}>
        {/* 左侧图标 */}
        <div className={styles.iconWrapper}>
          {type === 'covered' ? (
            <img src="https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/1554251_48_48_9a398c4c698c-4441-9c39-712390bc0ce6.png" />
          ) : (
            <img src="https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/30021/1554251_48_48_300fa0120d6f-4e3a-912f-9984a6a5ca71.png" />
          )}
        </div>

        {/* 右侧统计信息 */}
        <div className={styles.statisticsContent}>
          {/* 售后单数量 */}
          <div className={styles.statisticsItem}>
            <div className={styles.statisticsLabel}>
              <span>{labelPrefix}售后单</span>
              <Tooltip title={tooltipTextCount}>
                <QuestionCircleOutlined className={styles.questionIcon} />
              </Tooltip>
            </div>
            <Typography.Text className={styles.statisticsValue}>
              {orderCount}
            </Typography.Text>
          </div>

          {/* 售后金额 */}
          <div className={styles.statisticsItem}>
            <div className={styles.statisticsLabel}>
              <span>{labelPrefix}售后金额</span>
              <Tooltip title={tooltipTextAmount}>
                <QuestionCircleOutlined className={styles.questionIcon} />
              </Tooltip>
            </div>
            <Typography.Text className={styles.statisticsValue}>
              {orderAmount}
            </Typography.Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsCard;
export type { StatisticsCardProps };
