import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    file_upload: {
      display: 'flex',
      width: '100%',
      flexDirection: 'column',
    },
    drop_upload: {
      marginBottom: token.marginXXS,
    },
    upload_entry: css`
      padding: ${token.padding}px;
      display: flex;
      cursor: pointer;
      flex-direction: column;
      align-items: center;
      border-radius: ${token.borderRadius}px;
      border: 1px dashed ${token.colorBorder};
      background: ${token.colorFillAlter};
      &:hover {
        border-color: ${token.colorPrimary};
      }
    `,
    upload_entry_disabled: {
      cursor: 'not-allowed !important',
    },
    upload_icon: {
      display: 'flex',
      padding: token.padding,
      paddingTop: 0,
      color: token.colorPrimary,
      fontSize: token.sizeXXL,
    },
    upload_text: {
      color: token.colorTextDescription,
    },
  };
});
