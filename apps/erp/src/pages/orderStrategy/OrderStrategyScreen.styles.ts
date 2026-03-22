import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    order_strategy_screen: css`
      flex: 1;

      .ant-tabs {
        background-color: ${token.colorWhite};

        .ant-tabs-nav {
          margin: 0;
          padding: 0 ${token.paddingSM}px;
        }
      }
    `,
    order_strategy_alert_wrap: css`
      padding: ${token.paddingSM}px ${token.paddingXS}px 0;
      background-color: ${token.colorWhite};

      .ant-alert {
        padding: ${token.paddingXS}px ${token.paddingSM}px;
      }
    `,
  };
});
