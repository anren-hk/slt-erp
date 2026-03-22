import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    layout_wrap: css`
      width: 100vw;
      height: 100vh;
      position: relative;
      min-width: 500px;
      min-height: 870px;
      overflow-x: hidden;
      overflow-y: auto;
      font-size: ${token.fontSize}px;
      background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_4320_2700_29c91b80cb49-43f0-8979-66fe6efb0915.png');
      background-size: cover;
      background-attachment: fixed;

      .common_content_wrap {
        width: 100%;
        height: 100%;

        .common_content {
          z-index: 2;
          width: 500px;
          background-color: ${token.colorWhite};
        }

        .login_content {
          margin-right: 100px;
          border-radius: ${token.sizeXS}px;
          height: 570px;
        }

        .register_content {
          height: 100%;
        }
      }

      .login_content_wrap,
      .register_content_wrap {
        justify-content: flex-end;
      }

      @media screen and (max-width: 700px) {
        .login_content_wrap {
          justify-content: center;

          .login_content {
            margin: 0;
          }
        }
      }
    `,
    slt_logo: css`
      position: fixed;
      top: 24px;
      left: 40px;
      height: 48px;
      z-index: 1;
    `,
    slt_banner: css`
      z-index: 0;
      height: 60%;
      min-height: 530px;
      position: absolute;
      left: 22%;
      top: 23%;
    `,
  };
});
