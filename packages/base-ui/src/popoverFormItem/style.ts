import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
  popoverFormItem: css`
    .ant-form-item-explain-error {
      display: none !important;
    }
  `,
}));
