import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    goodsEmpty: css`
      margin-top: ${token.marginSM}px;
      border-radius: ${token.borderRadiusLG}px;
      background-color: ${token.colorBgLayout};

      .${prefixCls}-empty {
        margin: 0;
        height: 117px;
        display: flex;
        align-items: center;
        justify-content: center;

        .${prefixCls}-empty-image {
          margin: 0;
        }
      }
    `,
    avatar: css`
      .${prefixCls}-avatar > img {
        width: 48px;
        height: 48px;
      }
    `,
    checkbox: css`
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 2;

      .${prefixCls}-checkbox-inner {
        width: 32px;
        height: 32px;
      }
      .${prefixCls}-checkbox-checked .${prefixCls}-checkbox-inner::after {
        transform: rotate(45deg) scale(2) translate(-50%, -50%);
        -webkit-transform: rotate(45deg) scale(2) translate(-50%, -50%);
        -ms-transform: rotate(45deg) scale(2) translate(-50%, -50%);
        top: 60%;
        inset-inline-start: 32%;
      }
    `,
    card_info: css`
      .${prefixCls}-descriptions-view .${prefixCls}-descriptions-row {
        .${prefixCls}-descriptions-item {
          padding-bottom: ${token.paddingSM}px;

          .${prefixCls}-descriptions-item-label {
            color: ${token.colorText};
          }
        }
      }
    `,
  };
});
