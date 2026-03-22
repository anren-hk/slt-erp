import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css }) => {
  return {
    storeGoodsSyncForm: css`
      padding-top: 8px;
      width: 100%;

      .ant-form-item {
        margin-bottom: 8px;
      }
    `,
    dropdown: css`
      .ant-dropdown-menu-item {
        padding: 0 !important;

        .ant-dropdown-menu-title-content {
          display: flex;
        }

        .ant-typography {
          padding: 5px 12px;
          width: 100%;
        }
      }
    `,
  };
});

export default useStyles;
