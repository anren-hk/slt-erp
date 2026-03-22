import { Flex, StarFilled, StarOutlined, useDesignToken } from '@slt/base-ui';
import { useStyles } from './MarketSupplierInfo.styles';
import type { FavoriteStatus } from '@slt/services';

export const StarButton = (props: {
  label: string;
  onStarClick?: () => void;
  favorite?: FavoriteStatus;
}) => {
  const { favorite, label, onStarClick } = props;
  const { styles } = useStyles();
  const token = useDesignToken();

  return (
    <Flex
      gap={6}
      align="center"
      className={styles.labelText}
      onClick={onStarClick}
    >
      {favorite ? (
        <StarFilled style={{ color: token['yellow-6'] }} />
      ) : (
        <StarOutlined />
      )}
      <span>{favorite ? '取消收藏' : label}</span>
    </Flex>
  );
};
