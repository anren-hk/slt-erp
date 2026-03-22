import { FloatButton } from '@slt/base-ui';
import { useStyles } from './BackTop.styles';

const { BackTop: AntdBackTop } = FloatButton;

export const BackTop = () => {
  const { styles } = useStyles();
  return (
    <AntdBackTop
      className={styles.backTop}
      shape="square"
      description="返回顶部"
    />
  );
};
