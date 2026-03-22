import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    roundedStyles: css`
      .ant-tag {
        border-radius: 4px;
      }

      .ant-btn,
      .ant-input,
      .ant-input-outlined,
      .ant-select,
      .ant-cascader,
      .ant-select-selector,
      .ant-picker,
      .ant-input-number {
        border-radius: 6px;
      }

      .ant-tabs-tab {
        border-top-left-radius: 8px !important;
        border-top-right-radius: 8px !important;
      }
    `,
  };
});
