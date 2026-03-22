import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  categoryRow: css`
    padding: 8px;
    border-left: 2px solid transparent;
    transition: all 0.5s;

    :hover {
      border-left: 2px solid ${token.colorPrimary};
      background: linear-gradient(to right, #e6f4ff 65%, ${token.colorWhite});
    }
  `,
  categoryTitle: css`
    font-weight: bold;
  `,
  categoryItem: css`
    transition: all 0.5s;
    :hover {
      cursor: pointer;
      color: ${token.colorPrimary}!important;
    }
  `,
  divider: css`
    width: 3px;
    height: 14px;
    background: ${token.colorPrimary};
  `,
}));
