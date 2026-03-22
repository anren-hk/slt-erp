import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => ({
  formPage: css`
    height: 100%;
  `,
  actions: {
    width: '100%',
    backgroundColor: token.colorWhite,
    padding: `${token.paddingXS}px ${token.padding}px`,
  },
  groupContainer: {
    // minHeight: '90%',
    margin: token.marginXS,
    padding: `${token.paddingLG}px ${token.paddingLG}px`,
    backgroundColor: token.colorWhite,
  },
}));
