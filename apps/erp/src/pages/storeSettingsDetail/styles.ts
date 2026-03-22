import { createStyles } from 'antd-style';

const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    tabs: css`
      &.${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          margin: 0 ${token.marginSM}px;
        }

        .${prefixCls}-tabs-content-holder {
          .${prefixCls}-tabs-content {
            height: 100%;

            .${prefixCls}-tabs-tabpane {
              height: 100%;
              overflow: hidden auto;

              .${prefixCls}-form {
                .${prefixCls}-form-item {
                  margin-bottom: ${token.paddingXS}px;
                }
              }
            }
          }
        }
      }
    `,
  };
});

export default useStyles;
