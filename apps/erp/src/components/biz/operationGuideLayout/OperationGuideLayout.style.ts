import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    layout: {
      width: '100%',
      height: '100%',
      backgroundColor: token.colorBgLayout,
      overflowY: 'auto',
      overflowX: 'hidden',
      padding: token.paddingXS,
    },
    contentWrapper: {
      display: 'flex',
      alignItems: 'stretch',
      minHeight: '100%',
      width: '100%',
    },
    leftSidebar: {
      flex: 5,
      flexShrink: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: token.colorWhite,
    },
    rightContent: {
      flex: 1,
      flexShrink: 0,
      minWidth: '300px',
      marginLeft: token.paddingXS,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: token.colorWhite,
    },
  };
});
