import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => ({
  indexPage: css`
    height: 100%;
    margin: ${token.marginXS}px;
    .ant-typography {
      margin-bottom: 0 !important ;
    }
  `,
  // flexContainer: {
  //   minHeight: '100vh',
  //   display: 'flex',
  //   flexDirection: 'column',
  //   justifyContent: 'space-between',
  // },
  card: {
    padding: `${token.paddingXS}px ${token.paddingSM}px ${token.paddingSM}px ${token.paddingSM}px`,
    backgroundColor: token.colorWhite,
  },
}));
