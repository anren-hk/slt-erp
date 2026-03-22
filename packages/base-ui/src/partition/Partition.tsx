import { Flex, Typography } from 'antd';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FullSpin } from '../fullSpin/FullSpin';
import type { PartitionProps } from './Partition.type';

const { Title } = Typography;

const defaultLevel = 4;

export const Partition = (props: PartitionProps) => {
  const {
    className,
    wrapperClassName,
    titleClassName,
    title,
    children,
    extraNode,
    level = defaultLevel,
    titleJustify = 'space-between',
    loading = false,
    ...rest
  } = props;

  return (
    <Flex
      vertical
      className={twMerge(
        'bg-white px-sm py-xs',
        loading && 'relative',
        className,
      )}
      {...rest}
    >
      <Flex justify={titleJustify} align="center" gap={16} className="mb-sm">
        <Title level={level} className={clsx('!mb-0', titleClassName)}>
          {title}
        </Title>
        {extraNode}
      </Flex>

      <div className={twMerge(loading && 'relative', wrapperClassName)}>
        {children}

        <FullSpin spinning={loading} />
      </div>
    </Flex>
  );
};
