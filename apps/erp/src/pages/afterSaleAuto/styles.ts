import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
  afterSaleAuto: css`
    .ant-tabs-nav {
      margin-bottom: 8px;
    }
    .ant-tabs-nav-wrap {
      background-color: #fff;
      padding: 0 12px;
    }
    .ant-tabs-content {
      height: 100%;
    }

    .ant-tabs-tabpane {
      height: 100%;
    }
  `,
  ownerWarehouseData: css`
    .ant-form-item {
      margin-bottom: 0;
    }
  `,
}));
