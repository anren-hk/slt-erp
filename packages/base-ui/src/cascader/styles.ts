import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    cascaderPopup: css`
      .ant-cascader-menu {
        max-width: 240px;

        .ant-cascader-menu-item-content {
          width: 100%;
          overflow: clip;
          text-overflow: ellipsis;
        }
      }
    `,
  };
});
