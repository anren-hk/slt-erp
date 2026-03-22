import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  content: css`
    padding: ${token.padding}px;
  `,
  inputRow: css`
    display: flex;
    gap: ${token.padding}px;
    margin-bottom: ${token.marginLG}px;
  `,
  input: css`
    flex: 1;
  `,
  resultBox: css`
    display: flex;
    align-items: center;
    text-align: center;
    padding: ${token.paddingLG}px;
    border-radius: ${token.borderRadius}px;
    margin-bottom: ${token.marginLG}px;
  `,
  successBox: css`
    background-color: ${token.colorSuccessBg};
    border: 1px solid ${token.colorSuccessBorder};
  `,
  errorBox: css`
    background-color: ${token.colorErrorBg};
    border: 1px solid ${token.colorErrorBorder};
  `,
  icon: css`
    font-size: 52px;
  `,
  successIcon: css`
    color: ${token.colorSuccess};
  `,
  errorIcon: css`
    color: ${token.colorError};
  `,
  resultText: css`
    font-size: 16px;
    font-weight: 500;
    /**自动换行 最大宽度为父级 最多三行  超出省略 */
    display: -webkit-box;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `,
  errorHint: css`
    color: ${token.colorError};
    font-size: 13px;
    margin-top: 4px;
  `,
  footer: css`
    display: flex;
    justify-content: flex-end;
    padding: ${token.paddingSM}px ${token.padding}px;
    border-top: 1px solid ${token.colorBorderSecondary};
  `,
}));
