import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, cx, prefixCls }) => {
  const tabs_items_hover_color = cx(css``);

  const tabs_items_close = cx(css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextSecondary};
    margin-left: ${token.marginSM}px;
    visibility: hidden;
  `);

  const tabs_items_icon = cx(css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextSecondary};
  `);

  const tabs_drag_handle = cx(css`
    display: inline-flex;
    align-items: center;
    margin-right: ${token.marginXXS}px;
    color: ${token.colorTextSecondary};
    cursor: grab;
    &:active {
      cursor: grabbing;
    }
  `);

  return {
    main_tabs: css`
      height: 100%;
      width: 0;
      flex: 1;
      overflow: visible;
      padding-top: 10px;

      .${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          margin: 0;

          &::before {
            display: none;
          }

          .${prefixCls}-tabs-ink-bar {
            display: none;
          }

          .${prefixCls}-tabs-tab {
            padding: 0;
            margin: 0;
          }

          .${prefixCls}-tabs-tab-active {
            font-weight: 500;
            background-color: ${token.colorWhite};
            border-top-left-radius: 6px;
            border-top-right-radius: 6px;

            .${prefixCls}-dropdown-trigger {
              color: ${token.colorPrimary} !important;
            }
          }
        }
      }
    `,
    tabs_items: css`
      padding-left: ${token.paddingSM}px;
      padding-right: ${token.paddingSM}px;
      color: ${token.colorTextSecondary};
      display: flex;
      height: 30px;
      align-items: center;
      font-weight: 400;

      &:hover {
        .${tabs_items_hover_color} {
          color: ${token.colorPrimary};
        }
        .${tabs_items_close} {
          visibility: visible !important;
        }
        .${tabs_items_icon} {
          color: ${token.colorPrimary};
        }
      }
    `,
    tabs_items_hover_color,
    tabs_items_active: {
      fontWeight: 500,
      color: token.colorPrimary,
    },
    tabs_items_close,
    tabs_items_close_visible: {
      visibility: 'visible',
    },
    tabs_items_icon: {
      color: token.colorPrimary,
      fontSize: token.sizeSM,
      marginRight: `${token.marginXS}px !important`,
    },
    tabs_drag_handle,
  };
});
