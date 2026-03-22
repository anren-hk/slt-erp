import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, cx, prefixCls }) => {
  return {
    form_item_style: css`
      .${prefixCls}-col {
        max-width: 100% !important;
      }
    `,
  };
});
