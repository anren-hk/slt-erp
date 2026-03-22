import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    menu_bar: {
      paddingTop: token.marginSM,
      paddingBottom: token.marginSM,
      overflowX: 'hidden',
      overflowY: 'auto',
      height: '100%',
      scrollbarWidth: 'none',
    },
  };
});
