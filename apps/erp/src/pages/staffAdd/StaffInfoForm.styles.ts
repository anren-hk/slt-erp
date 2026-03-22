import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => ({
  spinContainer: css`
    height: 100%;
    .ant-spin-container {
      height: 100%;
    }
  `,
  formPage: css`
    height: 100%;
  `,
  actions: {
    width: '100%',
    backgroundColor: token.colorWhite,
    padding: `${token.paddingXS}px ${token.padding}px`,
    borderTop: `1px solid ${token.colorSplit}`,
  },
}));
