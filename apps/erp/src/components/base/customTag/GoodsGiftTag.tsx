import { Tag } from '@slt/base-ui';
import { clsx } from 'clsx';

type Props = {
  className?: string;
};

/**赠品标签 */
export const GoodsGiftTag = (props: Props) => {
  const { className } = props;
  return (
    <Tag
      className={clsx(
        'rounded-sm border-orange-3 bg-orange-1 text-orange-6',
        className,
      )}
    >
      赠
    </Tag>
  );
};
