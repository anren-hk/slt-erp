import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => ({
  container: css`
    height: 100%;
  `,
  leftContainer: css`
    border-right: 1px solid ${token.colorSplit};
  `,
  roleTree: css`
    .ant-tree-switcher {
      width: 0;
    }
  `,
  rightContainer: css`
    width: 1px;
    .${prefixCls}-tabs {
      width: 100%;
      height: 100%;

      .${prefixCls}-tabs-nav {
        margin: 0;
        padding: 0 ${token.paddingLG}px;
      }

      .${prefixCls}-tabs-content {
        height: 100%;

        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    }
  `,
}));
