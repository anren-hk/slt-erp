import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => ({
  indexPage: css`
    /* height: 100%; */
    margin: ${token.marginXS}px;
    .ant-typography {
      margin-bottom: 0 !important ;
    }
  `,
  // actions: {
  //   width: '100%',
  //   backgroundColor: token.colorWhite,
  //   padding: `${token.paddingXS}px ${token.padding}px`,
  // },
  card: {
    // minHeight: '90%',
    // margin: token.marginXS,

    padding: `${token.paddingXS}px ${token.paddingSM}px ${token.paddingSM}px ${token.paddingSM}px`,
    backgroundColor: token.colorWhite,
  },
}));
