import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  container: css`
    width: 1280px;
  `,
  sendPlace: css`
    font-size: 12px;
    color: ${token.colorTextDescription};
  `,
  labelText: css`
    font-size: 14px;
    color: ${token.colorTextDescription};
    cursor: pointer;

    .anticon {
      font-size: 16px;
    }
  `,
  analysisItems: css`
    width: 524px;

    .item-number {
      font-size: 20px;
    }
  `,
}));
