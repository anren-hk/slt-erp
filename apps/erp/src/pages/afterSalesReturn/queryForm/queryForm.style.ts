import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    query_form: css`
      .${prefixCls}-form-item {
        margin-bottom: ${token.marginXS}px;
      }
    `,
  };
});
