import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    find_pwd_form: css`
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 320px;

      .${prefixCls}-form-item {
        margin-bottom: 20px;
      }
    `,
  };
});
