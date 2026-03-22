import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    columnsSettingBtn: {
      cursor: 'pointer',
      height: 22,
      border: 'none',
      padding: '0 4px',
    },
    columnsSettingTable: css`
      .ant-table-row-expand-icon-collapsed {
        margin-top: 4px !important;
      }
    `,
  };
});
