import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    menu_bar: {
      paddingTop: token.marginSM,
      paddingBottom: token.marginSM,
      overflowX: 'hidden',
      overflowY: 'auto',
      background: '#2c2c2c',
      height: '100%',
      scrollbarWidth: 'none',
    },
  };
});
