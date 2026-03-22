import { createStyles } from 'antd-style';

export const useStyles = createStyles(
  ({ prefixCls, token, css, cx }, props: { isConcise?: boolean }) => {
    const goodsName = cx(css`
      width: ${props?.isConcise ? '164px' : '186px'};
      font-size: ${token.fontSize}px;
    `);

    const moreInfo = cx(css`
      opacity: 0;
      z-index: -99;
      width: 100%;
      background-color: white;
      top: 378px;
      position: absolute;
      padding: 8px ${token.paddingSM}px;
      border-top: 1px dashed #d9d9d9;
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    `);

    const actionsArea = cx(css`
      opacity: 0;
      padding: 12px;
      position: absolute;
      width: 246px;
      height: 246px;
      background-color: rgba(0, 0, 0, 0.4);
      border-radius: 8px;
    `);

    const copyStar = cx(css`
      position: absolute;
      top: 12px;
      right: 12px;
    `);

    return {
      goodsCardContainer: css`
        cursor: pointer;
        border-radius: 8px;
        position: relative;

        &:hover {
          .${actionsArea} {
            opacity: 1;
          }

          .${copyStar} {
            opacity: 0;
          }
        }
      `,
      goodsCardMain: css`
        &:hover {
          .${goodsName} {
            color: ${token.colorPrimary};
          }
        }
      `,
      goodsCardMainHover: css`
        box-shadow:
          0px 100px 80px 0px rgba(0, 0, 0, 0.06),
          0px 22.336px 17.869px 0px rgba(0, 0, 0, 0.04),
          0px 6.65px 5.32px 0px rgba(0, 0, 0, 0.02);
      `,
      goodsName,
      moreInfo,
      moreInfoHover: css`
        opacity: 1;
        z-index: 3;
        box-shadow:
          0px 100px 80px 0px rgba(0, 0, 0, 0.06),
          0px 22.336px 17.869px 0px rgba(0, 0, 0, 0.04),
          0px 6.65px 5.32px 0px rgba(0, 0, 0, 0.02);
      `,
      actionsArea,
      checkbox: css`
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 2;

        .${prefixCls}-checkbox-inner,.${prefixCls}-checkbox-input {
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
      unStar: css`
        width: 24px;
        height: 24px;
        color: ${token.colorText};
        border: 1px solid ${token.colorBorder};
        background-color: ${token.colorWhite};
        border-radius: ${token.borderRadius}px;
        user-select: none;
      `,
      star: css`
        color: ${token.yellow6};
        background-color: ${token.yellow1};
      `,
      copyStar,
    };
  },
);
