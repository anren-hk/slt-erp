import { createStyles } from 'antd-style';
import { Button, type ButtonProps } from '../button/Button';
import { useMemo } from 'react';
import {
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';

type LinkButtonProps = ButtonProps & {
  sceneType?: 'add' | 'delete' | 'reload';
};

export const LinkButton = (props: LinkButtonProps) => {
  const { sceneType, icon, children, className, ...rest } = props;
  const { styles, cx } = useStyles();

  const buttonIcon = useMemo(() => {
    switch (sceneType) {
      case 'add':
        return <PlusOutlined />;
      case 'delete':
        return <DeleteOutlined />;
      case 'reload':
        return <ReloadOutlined />;
      default:
        return icon;
    }
  }, [icon, sceneType]);

  return (
    <Button
      {...rest}
      icon={buttonIcon}
      type="link"
      className={cx(styles.link_button, className)}
    >
      {children}
    </Button>
  );
};

const useStyles = createStyles(({ css, token }) => {
  return {
    link_button: css`
      padding: 0;
      height: unset;
      font-size: ${token.fontSizeLG}px;
      line-height: ${token.lineHeightHeading4};
      gap: 4px;
    `,
  };
});
