import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, cx, token, prefixCls }) => ({
  yellow: css`
    color: rgb(245, 154, 35);
  `,
  red: css`
    color: rgb(255, 0, 0);
  `,
  green: css`
    color: rgb(82, 196, 26);
  `,
  blue: css`
    color: rgb(21, 119, 255);
  `,
}));
