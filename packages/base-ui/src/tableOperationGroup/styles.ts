import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    dropdown_overlay: css`
      .${prefixCls}-dropdown-menu {
        .${prefixCls}-dropdown-menu-item {
          &,
          & .ant-btn {
            color: ${token.colorPrimary};
          }
        }
      }
    `,
  };
});
