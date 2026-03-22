import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    container: css`
      width: 100%;
      background: ${token.colorBgContainer};
      border-radius: ${token.borderRadiusLG}px;
      .${prefixCls}-image-mask {
        border-radius: 8px;
      }
      .slick-next {
        width: 28px;
        height: 28px;
        background: ${token.colorTextTertiary};
        border-radius: 50%;
      }
      .slick-next::after {
        top: 8.343146px;
        left: 6px;
      }
      .slick-prev {
        width: 28px;
        height: 28px;
        background: ${token.colorTextTertiary};
        border-radius: 50%;
      }
      .slick-prev::after {
        top: 8.343146px;
        left: 10px;
      }
    `,
  };
});
