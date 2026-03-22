import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    inspect_goods_wrap: css`
      width: 100%;
      height: 100%;

      .${prefixCls}-spin-container {
        width: 100%;
        height: 100%;
      }
    `,
    inspect_goods_left: css`
      padding: ${token.paddingSM}px ${token.padding}px;
      width: 300px;
      height: 100%;
      background-color: ${token.colorWhite};

      .${prefixCls}-form {
        height: 100%;
        display: flex;
        flex-direction: column;

        .${prefixCls}-form-item {
          margin-bottom: ${token.marginSM}px;
        }
      }
    `,
    scan_status: css`
      margin-top: ${token.marginSM}px;
      height: 60px;
      border: 1px dashed;
      font-size: 20px;
    `,
  };
});
