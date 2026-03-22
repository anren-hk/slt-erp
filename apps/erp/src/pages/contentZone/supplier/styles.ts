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
      .ant-select-selector {
        border-radius: 6px;
      }
    `,
  };
});
