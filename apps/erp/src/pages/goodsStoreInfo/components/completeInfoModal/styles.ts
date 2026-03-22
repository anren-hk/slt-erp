import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
  completeInfoModal: css`
    .ant-modal-body {
      padding-top: 0;
    }
    .ant-tabs-content,
    .ant-tabs-tabpane {
      height: 100%;
    }
  `,
}));
