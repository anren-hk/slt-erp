import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => {
  return {
    tabs: css`
      & {
        height: 100%;
      }

      .ant-tabs,
      .ant-tabs-content,
      .ant-tabs-tabpane {
        height: 100%;
      }

      .ant-tabs-nav {
        margin: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }
    `,
    addOrEditForm: css`
      .upload_draggable {
        margin: 0;
      }
    `,
  };
});
