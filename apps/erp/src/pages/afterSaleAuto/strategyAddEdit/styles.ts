import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  form: css`
    width: 50%;
    padding: 24px;
    .ant-form-item {
      margin-bottom: 8px !important;
    }
  `,
  fixedBottom: css`
    position: fixed;
    bottom: 0;
    left: 60px;
    right: 0;
    z-index: 100;
    background: ${token.colorBgContainer};
    padding: ${token.paddingSM}px;
    border-top: 1px solid ${token.colorBorderSecondary};
  `,
  container: css`
    height: calc(100vh - 180px);
    overflow-y: auto;
    background: ${token.colorBgContainer};
  `,
}));
