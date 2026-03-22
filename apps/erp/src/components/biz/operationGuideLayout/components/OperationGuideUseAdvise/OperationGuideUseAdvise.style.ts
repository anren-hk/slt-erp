import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token }) => {
  return {
    wrapper: {
      paddingLeft: token.paddingSM,
      paddingRight: token.paddingSM,
    },
    container: {
      width: '100%',
      backgroundColor: '#E6F4FF',
      borderRadius: token.borderRadius,
      padding: token.paddingMD,
    },
  };
});
