import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
  drop_upload: css`
    flex: 1;
    width: 100%;
    margin-top: ${token.margin}px;
    .drop_upload_button {
      cursor: pointer;
      width: 80px;
      height: 80px;
      border: 1px dashed ${token.colorBorder};
      background: ${token.colorFillAlter};
    }
    .drop_upload_entry {
      padding: ${token.padding}px;
      flex: 1;
      cursor: pointer;
      flex-direction: column;
      align-items: center;
      border-radius: ${token.borderRadius}px;
      border: 1px dashed ${token.colorBorder};
      &:hover {
        border-color: ${token.colorPrimary};
      }
    }
    .upload_entry_disabled {
      cursor: not-allowed !important;
    }

    .upload_entry_text {
      color: ${token.colorTextDescription};
    }
  `,
}));
