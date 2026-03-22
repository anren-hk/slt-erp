import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  image_common_styles: css`
    object-fit: contain;
  `,
  bookBigImg: {
    position: 'relative',
    width: 480,
    height: 480,
  },
  bookBigImgSmall: css`
    position: relative;
    overflow: hidden;
    width: 100%;
    height: 100%;

    img {
      width: 480px;
      height: 480px;
    }
  `,
  mask: css`
    position: absolute;
    top: 0;
    left: 0;
    display: none;
    width: 240px;
    height: 240px;
    background: rgba(233, 233, 233, 50%);
    cursor: move;
  `,
  bookBigImgBig: css`
    position: absolute;
    top: 0;
    left: 480px;
    z-index: 999;
    display: none;
    overflow: hidden;
    width: 480px;
    height: 480px;

    img {
      width: 960px;
      height: 960px;
    }
  `,
  changeThumbnail: css`
    user-select: none;
    width: 14px;
    height: 64px;
    cursor: pointer;
    border: 1px solid ${token.colorBorder};
    background-color: ${token.colorFillTertiary};

    &:first-child {
      margin-right: 6px;
    }

    &:last-child {
      margin-left: 6px;
    }
  `,
  appearanceMiddle: css`
    display: flex;
    justify-content: flex-start;
    align-items: center;
    /* padding: ${token.paddingSM}px 0; */
    margin-top: ${token.marginSM}px;
    background-color: ${token.colorWhite};
  `,
  thumbnailWrap: css`
    position: relative;
    overflow: hidden;
    max-width: 444px;
  `,
  thumbnailList: css`
    position: relative;
    display: flex;
    width: 1030px;
    img {
      display: block;
      margin-right: ${token.marginSM}px;
      width: 64px;
      height: 64px;
      cursor: pointer;

      &:last-child {
        margin: 0;
      }

      &::selection {
        background: none;
      }
    }
  `,
}));
