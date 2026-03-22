import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    radio_group: css`
      display: flex !important;
      flex-wrap: wrap;
      .${prefixCls}-radio-wrapper {
        margin-right: 0;
      }
      .${prefixCls}-radio-wrapper span.ant-radio + * {
        padding-right: 0;
      }
    `,
    shopType_item: {
      width: '100px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: token.margin,
      marginBottom: token.margin,
    },
  };
});
