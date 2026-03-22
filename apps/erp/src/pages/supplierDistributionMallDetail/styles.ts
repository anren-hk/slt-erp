import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    tabs: css`
      padding-top: ${token.paddingXS}px;
      background: ${token.colorWhite};

      .${prefixCls}-tabs-nav {
        margin-bottom: 0;
      }
    `,
    batchDelistRadioGroup: css`
      .${prefixCls}-radio {
        align-self: flex-start;
        margin-top: ${token.marginXXS}px;
      }
    `,
  };
});
