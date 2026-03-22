import {
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import clsx from 'clsx';

export type StatisticsItemProps = {
  icon?: JSX.Element;
  className?: string;
  label: string | JSX.Element;
  labelClassName?: string | undefined;
  value: string | number | undefined;
  valueClassName?: string | undefined;
  /** 提示语 */
  tooltip?: string;
};

export const StatisticsItem = ({
  icon,
  className,
  label,
  labelClassName,
  value,
  valueClassName,
  tooltip,
}: StatisticsItemProps) => {
  return (
    <Flex align="center" className={className}>
      <Typography.Text className={clsx(labelClassName, 'text-base')}>
        {icon}
        {label}
        {tooltip ? (
          <Tooltip title={tooltip}>
            <QuestionCircleOutlined className="ml-xxs cursor-help" />
          </Tooltip>
        ) : null}
        ：
      </Typography.Text>
      <Typography.Text className={clsx('text-xl font-strong', valueClassName)}>
        {value}
      </Typography.Text>
    </Flex>
  );
};
