import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => {
  return {
    plus_icon: css`
      margin-right: ${token.marginXXS}px;
    `,
    checked_num: css`
      margin: 0 ${token.marginXXS}px;
    `,
  };
});

export default useStyles;
