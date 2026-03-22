import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    register_form: css`
      width: 360px;

      .${prefixCls}-form-item {
        margin-bottom: ${token.margin}px;

        .${prefixCls}-form-item-explain-error {
          font-size: ${token.fontSizeSM}px;
        }
      }
    `,

    small_height_form_item: css`
      .${prefixCls}-form-item-control .${prefixCls}-form-item-control-input {
        min-height: 20px;
      }
    `,
  };
});
