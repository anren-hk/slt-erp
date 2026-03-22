import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    user_avatar_dropdown: css`
      .${prefixCls}-dropdown-menu {
        width: 123px;
      }
    `,
  };
});
