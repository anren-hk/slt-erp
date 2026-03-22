import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => {
  return {
    option_wrap: css`
      margin-bottom: ${token.marginXS}px;
      padding-right: ${token.paddingXXS}px;
    `,
    option_content: css`
      .anticon {
        padding: 6px;
        color: ${token.colorTextDescription};
        visibility: hidden;

        &:hover {
          color: ${token.colorPrimary};
          background-color: ${token.colorFillTertiary};
        }
      }

      &:hover {
        background-color: ${token.colorBgLayout};

        .anticon {
          cursor: pointer;
          visibility: visible;
        }
      }

      .ant-checkbox + span {
        flex: 1;
        width: 0;
      }
    `,
    selected_option: css`
      background-color: ${token.colorPrimaryBg};

      &:hover {
        background-color: ${token.colorPrimaryBg};
      }
    `,
    option_item: css`
      flex: 1;
      padding-left: 8px;
      width: 0;
      overflow: hidden;
      line-height: 24px;

      & > span:last-child {
        width: 100%;
      }
    `,
  };
});
