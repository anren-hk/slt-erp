import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
  fareTemplate: css`
    .ant-tabs-nav-wrap {
      margin: 0 12px;
    }

    .ant-tabs-content {
      height: 100%;
    }

    .ant-tabs-tabpane {
      height: 100%;
    }
  `,
  fareFormList: css`
    .ant-form-item {
      margin: 0;
    }
  `,
  addBizTablePagination: css`
    .ant-select-selector {
      border-color: #d9d9d9 !important;
    }
  `,
}));
