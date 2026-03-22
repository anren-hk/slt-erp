import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  content: css`
    max-height: 60vh;
    overflow-y: auto;
    padding: 0 16px;
  `,
  important: css`
    margin: 16px 0;
    padding: 12px;
    background-color: ${token.colorErrorBg};
    border: 1px solid ${token.colorErrorBorder};
    border-radius: ${token.borderRadius}px;
  `,
  warning: css`
    margin: 16px 0;
    padding: 12px;
    background-color: ${token.colorWarningBg};
    border: 1px solid ${token.colorWarningBorder};
    border-radius: ${token.borderRadius}px;
  `,
  hint: css`
    margin-top: 24px;
    text-align: center;
  `,
}));
