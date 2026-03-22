import { Badge, Flex, Typography } from '@slt/base-ui';
import { useStyles } from '../NoticeDrawer.style';

type Props = {
  title: string;
  num: number;
};

/**
 * 消息中心左侧渲染组件-展示未读数量
 */
export const NoticeLeftBadge = (props: Props) => {
  const { title, num } = props;

  const { styles } = useStyles();

  return (
    <Flex gap={4}>
      <Typography.Text ellipsis className="w-max-[100px] text-base">
        {title}
      </Typography.Text>
      <Badge className={styles.custom_badge} count={num} />
    </Flex>
  );
};
