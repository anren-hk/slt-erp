import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    menu_popover: {
      [`.${prefixCls}-popover-content`]: {
        height: '100%',
        [`.${prefixCls}-popover-inner`]: {
          height: '100%',
          borderRadius: 0,
          padding: 0,
          boxShadow:
            '0px 9px 28px 8px #0000000D,0px 3px 6px -4px #0000001F,0px 6px 16px 0px #00000014',
          [`.${prefixCls}-popover-inner-content`]: {
            height: '100%',
          },
        },
      },
    },
    menu_node: css`
      width: 100%;
      height: 70px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin-bottom: 10px;
      color: ${token.colorWhite};
      cursor: pointer;
      border-radius: ${token.borderRadiusSM}px;

      &:hover {
        background: #494949;
      }

      &:last-child {
        margin-bottom: 0;
      }
    `,
    menu_node_active: {
      background: '#000',
    },
    menu_node_hover: {
      background: token.colorPrimaryHover,
    },
    menu_node_icon: {
      fontSize: token.fontSizeLG,
      lineHeight: '0px',
    },
    menu_node_name: {
      fontSize: '13px',
      paddingTop: '2px',
    },
    sub_menu_node: {
      color: token.colorText,
      paddingTop: token.paddingXS,
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      flexWrap: 'wrap',
      boxSizing: 'border-box',
    },
    sub_menu_group: {
      width: '170px',
      display: 'flex',
      flexDirection: 'column',
    },
    sub_menu_content: {
      marginLeft: token.marginSM,
      marginRight: token.marginSM,
      display: 'flex',
      alignItems: 'center',
      width: '170px',
      height: '32px',
      lineHeight: '32px',
    },
    sub_menu_icon: {
      marginLeft: token.marginXXS,
      marginRight: token.marginXXS,
      fontSize: token.fontSizeHeading5,
      lineHeight: '0px',
    },
    sub_menu_name: {
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontSize: 13,
      fontWeight: 600,
    },
    extra_style: {
      marginBottom: token.marginXS,
    },
  };
});
