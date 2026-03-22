import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    success_tips: css`
      margin-bottom: ${token.marginXXS}px;
      color: ${token.colorSuccess};
    `,
    fail_tips: css`
      margin-bottom: ${token.marginXXS}px;
      color: ${token.colorError};
    `,
  };
});
