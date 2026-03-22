import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    drop_upload: {
      display: 'flex',
      width: '84px',
      height: '100%',
      cursor: 'pointer',
      color: token.colorTextSecondary,
    },
    drop_upload_disabled: {
      cursor: 'not-allowed',
      color: token.colorTextDisabled,
    },
    upload_wrapper: {
      position: 'relative',
      width: '84px',
      height: '100%',
      borderRadius: token.borderRadiusLG,
      border: `1px dashed ${token.colorBorder}`,
      background: token.colorBgLayout,
    },
    upload_entry: {
      width: '100%',
      height: '100%',
      gap: '4px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: token.colorTextDescription,
    },
    upload_mask_wrapper: {
      display: 'none',
      position: 'absolute',
      left: 0,
      top: 0,
      height: '100%',
      width: '100%',
    },
    upload_mask: {
      height: '100%',
      width: '100%',
      borderRadius: '2px',
      backgroundColor: token.colorWhite,
      boxShadow:
        '0px 7.27px 22.62px 6.46px rgba(0, 0, 0, 0.05), 0px 2.42px 4.85px -3.23px rgba(0, 0, 0, 0.12),0px 4.85px 12.92px 0px rgba(0, 0, 0, 0.08);',
    },
    upload_mask_btn: css`
      .ant-btn {
        padding: 3px 15px;
      }
    `,
    upload_entry_icon: {
      fontSize: token.fontSizeHeading4,
    },
    upload_entry_text: {
      fontSize: token.fontSizeSM,
      paddingTop: token.paddingXXS,
    },
  };
});
