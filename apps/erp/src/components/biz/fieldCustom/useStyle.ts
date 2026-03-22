import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
  fieldCustomFormItem: css`
    .ant-form-item-label {
      label {
        white-space: normal;
        height: auto;
        min-height: 32px;
      }
    }
  `,
}));
