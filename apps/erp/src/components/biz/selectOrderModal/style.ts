import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
  modalContent: css`
    height: calc(
      100vh - 200px
    ); // 设置一个合适的固定高度,减去modal头部和底部的高度
    display: flex;
    flex-direction: column;
  `,
  mainTableWrapper: css`
    height: 60%; // 主表占60%高度
    padding: ${token.padding}px;

    .ant-pro-table {
      height: 100%;
      display: flex;
      flex-direction: column;

      .ant-pro-card {
        height: 100%;
        display: flex;
        flex-direction: column;
      }

      .ant-pro-card-body {
        flex: 1;
        height: 0;
        min-height: 0;
      }

      .ant-table-wrapper {
        height: 100%;

        .ant-spin-nested-loading,
        .ant-spin-container {
          height: 100%;
        }

        .ant-table {
          height: 100%;
        }

        .ant-table-container {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .ant-table-body {
          flex: 1;
          overflow: auto;
        }
      }
    }
  `,
  subTableWrapper: css`
    height: 40%; // 子表占40%高度
    border-top: 1px solid ${token.colorBorderSecondary};

    .ant-table-wrapper {
      height: 100%;

      .ant-spin-nested-loading,
      .ant-spin-container {
        height: 100%;
      }

      .ant-table {
        height: 100%;
      }

      .ant-table-container {
        height: 100%;
        display: flex;
        flex-direction: column;
      }

      .ant-table-body {
        flex: 1;
        overflow: auto;
      }
    }
  `,
}));
