import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    customer_tag_mgmt_tabs: css`
      width: 100%;
      height: 100%;

      .${prefixCls}-tabs,
        .${prefixCls}-tabs-content,
        .${prefixCls}-tabs-tabpane {
        height: 100%;
      }

      .${prefixCls}-tabs .${prefixCls}-tabs-nav {
        margin-bottom: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }
    `,
  };
});
