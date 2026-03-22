import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    form_wrap: css`
      flex: 1;
      width: 320px;

      .ant-btn:hover {
        color: ${token.colorWhite} !important;
        border: 1px solid #494949 !important;
        background-color: #494949 !important;
      }
    `,
    form_wrap_pwd: css`
      margin-top: 20px;
      font-size: ${token.fontSizeLG}px;

      .${prefixCls}-checkbox-wrapper:hover {
        .${prefixCls}-checkbox {
          .${prefixCls}-checkbox-inner {
            border: 1px solid #2c2c2c;
          }
        }
      }

      .${prefixCls}-checkbox-wrapper-checked,
        .${prefixCls}-checkbox-wrapper-checked:hover {
        .${prefixCls}-checkbox-checked {
          .${prefixCls}-checkbox-inner {
            border: 1px solid #2c2c2c !important;
            background-color: #2c2c2c !important;
          }
        }
      }
    `,
  };
});
