import { Tag } from '@slt/base-ui';

type GiftTagProps = {
  show: boolean;
};

/**赠品标签 */
export const GiftTag = (props: GiftTagProps) => {
  const { show } = props;
  return show ? (
    <Tag className="mr-xxs rounded-sm" color="#FA8C16">
      赠
    </Tag>
  ) : null;
};
