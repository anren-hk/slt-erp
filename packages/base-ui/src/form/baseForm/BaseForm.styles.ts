import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    small_spacing_form: css`
      .ant-form-item {
        margin-bottom: ${token.margin}px;
      }
    `,
    base_form: css`
      .ant-form-item .ant-form-item-label > label::after {
        margin-inline-end: ${token.marginXS}px;
      }
    `,
  };
});
