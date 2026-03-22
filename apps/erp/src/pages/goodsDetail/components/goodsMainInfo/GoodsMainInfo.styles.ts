import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  infoItemLabel: css`
    font-size: 14px;
    color: ${token.colorTextDescription};
    width: 56px;
  `,
  skuItemLabel: css`
    font-size: 12px;
    color: ${token.colorTextDescription};
  `,
  skuItemValue: css`
    font-size: 12px;
  `,
}));
