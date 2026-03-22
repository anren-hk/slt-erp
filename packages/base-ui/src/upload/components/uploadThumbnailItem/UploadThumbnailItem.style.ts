import { createStyles, cx } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  const popconfirm_style = cx(css`
    position: absolute;
    top: -8px;
    right: -8px;
    z-index: 10;
    display: none;
    cursor: pointer;
    color: ${token.colorError};
    font-size: ${token.sizeMD}px;
  `);
  return {
    upload_item: {
      width: '100%',
      height: '100%',
      background: token.colorWhite,
    },
    upload_thumbnail_item: css`
      position: relative;
      border: 1px solid ${token.colorBorderSecondary};
      padding: ${token.paddingXS}px;
      display: flex;
      width: 84px;
      height: 84px;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      &:hover {
        .${popconfirm_style} {
          display: flex;
        }
      }
    `,
    image_style: {
      objectFit: 'contain',
    },
    upload_loading: css`
      border: 1px solid ${token.colorBorderSecondary};
      padding: ${token.paddingXS}px;
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      border-radius: ${token.borderRadiusSM}px;
      font-size: ${token.sizeSM}px;
      background: ${token.colorFillTertiary};
      color: ${token.colorTextSecondary};
    `,
    upload_loading_icon: {
      marginBottom: token.marginXS,
      fontSize: token.sizeMD,
    },
    preview_mask: {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    operate_item: {
      display: 'inline-flex',
    },
    operate_divider: css`
      border-color: ${token.colorWhite} !important;
    `,
    popconfirm_style,
    popconfirm_open_style: {
      position: 'absolute',
      display: 'flex !important',
      top: '-8px',
      right: '-8px',
      zIndex: 10,
    },
    extra_tag: css`
      position: absolute !important;
      top: 0;
      left: 0;
      font-size: ${token.fontSize}px !important;
      height: 20px !important;
      line-height: 18px !important;
      border-top-right-radius: 4px !important;
      border-bottom-right-radius: 4px !important;
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0 !important;
    `,
    checked_info: css`
      font-size: ${token.fontSizeSM}px;
      color: ${token.colorError};
      position: relative;
      top: -2px;
    `,
    corrected: css`
      font-size: ${token.fontSizeSM}px;
      color: ${token.colorSuccess};
      position: relative;
      top: -2px;
    `,
  };
});
