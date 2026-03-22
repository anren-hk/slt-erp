import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => {
  return {
    form: css`
      display: flex;
      flex: 1;
      overflow: hidden;
      border-top: 1px solid ${token.colorBorderSecondary};

      &.ant-form {
        .ant-form-item {
          margin-bottom: 0;
        }
      }
    `,
    rules_spin: css`
      flex: 1;
      overflow: hidden;
      position: relative;

      .ant-spin-container {
        height: 100%;
      }
    `,
  };
});
