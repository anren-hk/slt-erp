import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  groupTitle: {
    color: token.colorTextSecondary,
  },
  formContainer: css`
    .ant-form-item {
      margin-bottom: 8px;
    }
  `,
  wordsFormItem: css`
    margin-bottom: 8px;
    .ant-form-item-control {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 8px;
      .ant-form-item-control-input {
        width: 494px;
      }
    }
  `,
  description: css`
    .ant-typography {
      color: ${token.colorTextDescription};
    }
  `,
}));
