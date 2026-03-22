import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  container: css`
    width: 80px;
    font-size: 14px;
    color: ${token.colorText};
    cursor: pointer;

    .anticon {
      font-size: 24px;
    }
  `,
  userName: css`
    font-size: 14px;
  `,
  greeting: css`
    font-size: 12px;
    color: ${token.colorTextDescription};
  `,
  menuDataWrap: css`
    border-radius: ${token.borderRadiusLG}px;
  `,
  announcementContainer: css`
    background-color: ${token.colorFillAlter};
    padding: ${token.paddingSM}px ${token.paddingXS}px;
    .ant-empty-normal {
      margin: 0 !important;
    }
    border-radius: 4px;
  `,
  announcementItem: css`
    color: ${token.colorTextDescription};
    font-size: 12px;
    cursor: pointer;
  `,
}));
