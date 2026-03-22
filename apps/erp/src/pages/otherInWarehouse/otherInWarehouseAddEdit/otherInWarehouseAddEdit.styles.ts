import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    form_item_style: css`
      .${prefixCls}-col {
        max-width: 100% !important;
      }
    `,
  };
});
