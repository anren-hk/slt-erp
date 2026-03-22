import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    area_wrap: css`
      position: relative;
      height: 490px;

      .${prefixCls}-select-dropdown {
        width: 100%;
        border: 1px solid ${token.colorBorder};
        box-shadow: unset;
        top: 0 !important;
        left: 0 !important;

        .${prefixCls}-cascader-menus {
          height: 480px;

          .${prefixCls}-cascader-menu {
            max-width: 33.3%;
            height: 100%;
            border-right: 1px solid ${token.colorBorder};
          }

          .${prefixCls}-cascader-menu:nth-of-type(3n) {
            border: none;
          }
        }
      }
    `,
  };
});
