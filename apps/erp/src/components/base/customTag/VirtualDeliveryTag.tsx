import { Tag } from '@slt/base-ui';
import { clsx } from 'clsx';

type Props = {
  className?: string;
};

/**虚拟发货 */
export const VirtualDeliveryTag = (props: Props) => {
  const { className } = props;
  return (
    <Tag
      className={clsx('rounded-sm border-red-3 bg-red-1 text-red-6', className)}
    >
      虚拟发货
    </Tag>
  );
};
