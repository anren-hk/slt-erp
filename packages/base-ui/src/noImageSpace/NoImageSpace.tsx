import { Flex, Typography } from 'antd';
import useStyles from './NoImageSpace.style';

/**
 * @Desc: 在MediaUpload组件的readonly为true时，所需的占位样式
 * @author anRen
 * @description 因为MediaUpload组件的readonly为true时，如果没有图片，组件会不显示，所以需要一个占位样式
 */
export const NoImageSpace = () => {
  const { styles, cx } = useStyles();
  return (
    <Flex justify="center" align="center" className={cx(styles.no_image_space)}>
      <Typography.Text>无</Typography.Text>
    </Flex>
  );
};
