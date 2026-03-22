import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => {
  return {
    paste_upload: css`
      width: 84px;
      height: 84px;
      border-radius: ${token.borderRadiusSM};
      background: ${token.colorBgLayout};
      color: ${token.colorText};
      border: 1px dashed ${token.colorBorder};
      color: transparent;
      cursor: pointer;
      &::placeholder {
        font-size: ${token.fontSizeSM}px; /* 设置字体大小 */
        white-space: pre-wrap; /* 允许自动换行 */
        overflow: auto; /* 隐藏溢出内容 */
        text-align: center;
        position: relative;
        top: -${token.fontSizeSM}px;
      }
      &:disabled {
        cursor: not-allowed;

        &::-webkit-input-placeholder {
          color: #bfbfbf;
        }
      }

      &:not(:disabled):hover {
        background: ${token.colorBgLayout};
      }

      &:not(:disabled):focus {
        box-shadow: 0px 0px 0px 3px rgba(51, 112, 238, 0.15);
        border: 1px dashed ${token.colorPrimaryBorder};
        outline: none;
      }
      &::-webkit-input-placeholder {
        text-align: center;
        color: #595959;
      }
    `,
    file_suspension: css`
      border: 1px dashed ${token.colorPrimary};
      background: ${token.colorPrimaryBg};

      &::-webkit-input-placeholder {
        text-align: center;
        color: ${token.colorPrimary};
      }
    `,
  };
});

export default useStyles;
