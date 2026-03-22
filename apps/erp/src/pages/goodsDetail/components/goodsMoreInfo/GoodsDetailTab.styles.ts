import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => ({
  container: css`
    position: relative;

    .${prefixCls}-affix, .${prefixCls}-anchor-wrapper {
      width: 94px !important;
      top: 58px !important;
    }

    .${prefixCls}-anchor-wrapper {
      background-color: white;
      border: 1px solid ${token.colorSplit};
      border-radius: ${token.borderRadius}px;
    }
  `,
  anchorContainer: css`
    visibility: hidden;
    position: absolute;
    right: 8px;
    top: -4px;
    background-color: white;
    z-index: -1;
  `,
  anchorAffixed: css`
    visibility: visible;
    z-index: 1;
  `,
  priceDescription: css`
    padding: ${token.paddingSM}px;
    background-color: ${token.colorWhite};

    & > div {
      background-color: ${token.colorFillTertiary};
    }
  `,
  rich_text_item: css`
    margin-left: 2em;
    color: ${token.colorTextDescription};

    ul,
    ol {
      margin-left: 1.5em;
    }
  `,
}));
