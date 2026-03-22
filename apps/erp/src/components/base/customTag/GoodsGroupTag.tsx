import { Tag } from '@slt/base-ui';
import { clsx } from 'clsx';

type Props = {
  className?: string;
};

/**组合商品标签 */
export const GoodsGroupTag = (props: Props) => {
  const { className } = props;
  return (
    <Tag
      className={clsx(
        'rounded-sm border-blue-3 bg-blue-1 text-blue-6',
        className,
      )}
    >
      组
    </Tag>
  );
};
