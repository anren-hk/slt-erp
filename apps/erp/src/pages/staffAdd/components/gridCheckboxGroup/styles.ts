import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  anchor: css`
    .ant-anchor:before {
      display: none !important;
    }
    .ant-anchor {
      padding-inline: 4px;
    }
    .ant-anchor .ant-anchor-link {
      padding-block: 0;
      padding-inline: 0;
    }
    .ant-anchor-ink {
      display: none !important;
    }
    a {
      font-size: 14px;
    }
  `,
}));
