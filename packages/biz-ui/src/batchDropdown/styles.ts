import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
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
}));
