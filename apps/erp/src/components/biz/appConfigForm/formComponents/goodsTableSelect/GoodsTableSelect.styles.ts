import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    modal: css`
      .${prefixCls}-modal-content {
        .${prefixCls}-modal-body {
          padding-top: 0;
        }
      }
    `,
  };
});
