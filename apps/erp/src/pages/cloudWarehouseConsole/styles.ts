import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
  cloudWarehouseConsole: css`
    width: 100%;
    height: 100%;
    background: ${token.colorWhite};

    .ant-tabs-nav {
      margin-bottom: 0;
      border-bottom: 1px solid ${token.colorBorderSecondary};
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
