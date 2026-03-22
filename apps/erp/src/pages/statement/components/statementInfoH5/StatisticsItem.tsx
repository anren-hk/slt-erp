import type { StatisticsItemProps } from '@/components/biz/StatisticsItem';
import {
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import clsx from 'clsx';

export const StatisticsItem = ({
  label,
  labelClassName,
  value,
  valueClassName,
  tooltip,
}: StatisticsItemProps) => {
  return (
    <Flex align="center" vertical className="pt-xs">
      <Typography.Text
        className={clsx('text-lg', valueClassName)}
        style={{ fontWeight: 500 }}
      >
        {value}
      </Typography.Text>
      <Typography.Text className={clsx(labelClassName)}>
        {label}
        {tooltip ? (
          <Tooltip title={tooltip}>
            <QuestionCircleOutlined className="text-sm" />
          </Tooltip>
        ) : null}
      </Typography.Text>
    </Flex>
  );
};
