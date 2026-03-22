import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  groupTitle: {
    color: token.colorTextSecondary,
  },
  formContainer: css`
    .ant-form-item {
      margin-bottom: 0px;
    }
  `,
  wordsFormItem: css`
    margin-bottom: 8px !important;
    .ant-form-item-control {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 8px;
      .ant-form-item-control-input {
        width: 494px;
      }
    }
  `,
  attachmentFormItem: css`
    margin-bottom: 8px !important;
    .ant-form-item-control {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 8px;
      .ant-form-item-control-input {
        width: 200px;
      }
    }
  `,
  description: css`
    .ant-typography {
      color: ${token.colorTextDescription};
    }
  `,
}));
