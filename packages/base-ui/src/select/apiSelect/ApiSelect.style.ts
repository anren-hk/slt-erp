import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token }) => {
  return {
    empty_text: {
      fontSize: token.fontSizeSM,
      textAlign: 'center',
      color: token.colorTextDescription,
      cursor: 'pointer',
    },
    loading_icon: {
      textAlign: 'center',
      pointerEvents: 'none',
    },
  };
});

export default useStyles;
