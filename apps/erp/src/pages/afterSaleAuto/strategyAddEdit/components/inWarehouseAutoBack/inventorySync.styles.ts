import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    form: css`
      .ant-form-item {
        margin-bottom: 8px !important;
      }
    `,
  };
});
