import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    login_form_tabs: css`
      font-size: 20px;

      &.${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          margin-bottom: 36px;

          &::before {
            border: none;
          }

          .${prefixCls}-tabs-tab {
            font-size: 20px;
            padding: ${token.paddingSM}px 0 10px;
          }
        }
      }
    `,
    login_form: css`
      .${prefixCls}-form-item {
        margin-bottom: 20px;
      }
    `,
  };
});
