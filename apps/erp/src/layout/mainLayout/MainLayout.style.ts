import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    main_layout: {
      display: 'flex',
      width: '100%',
      height: '100%',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    main_top: {
      height: '40px',
      paddingLeft: token.padding,
      paddingRight: token.padding,
      background: token.colorWhite,
    },
    main_bottom: {
      overflow: 'hidden',
      flex: 1,
    },
    content: {
      flex: 1,
      overflow: 'hidden',
    },
    content_top: css`
      &.${prefixCls}-layout-header {
        display: flex;
        height: 40px;
        width: 100%;
        overflow: hidden;
        align-items: center;
        padding: 0 10px;
      }
    `,
    content_bottom: {
      overflow: 'auto',
    },
    page_wrapper: {
      position: 'relative',
      display: 'flex',
      height: '100%',
      flexDirection: 'column',
      overflow: 'auto',
      scrollBehavior: 'smooth',
    },
    page_loading: {
      width: '100%',
      height: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
  };
});
