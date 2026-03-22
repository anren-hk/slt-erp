import { createStyles } from 'antd-style';

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    tabs: css`
      &.${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          margin: 0 12px;
        }

        .${prefixCls}-tabs-content-holder {
          .${prefixCls}-tabs-content {
            height: 100%;
            .${prefixCls}-tabs-tabpane {
              height: 100%;
              overflow: hidden auto;
            }
          }
        }
      }
    `,
    imageFormItem: css`
      margin-bottom: 4px !important;
    `,
    platformGoodsCategories: css`
      .ant-empty {
        margin: auto;
      }
    `,
  };
});

export default useStyles;
