import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    delete_icon: css`
      color: ${token.colorTextDescription};
      cursor: pointer;
    `,
    show_delete_icon: css`
      visibility: visible !important;
    `,
  };
});
