import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    finance_bill_tabs_wrap: css`
      height: 100%;
      width: 100%;
      background-color: ${token.colorWhite};
      .${prefixCls}-tabs {
        height: 100%;
        .${prefixCls}-tabs-content-holder {
          height: 100%;
          .${prefixCls}-tabs-content {
            height: 100%;
            .${prefixCls}-tabs-tabpane {
              height: 100%;
            }
          }
        }
      }
    `,
  };
});
