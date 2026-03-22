import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css, cx }) => {
  const goodsName = cx(css``);

  return {
    rankingItemContainer: css`
      width: 248px;
      height: 64px;
    `,
    goodsContainer: css`
      &:hover {
        .${goodsName} {
          color: ${token.colorPrimary};
        }
      }
    `,
    goodsName,
  };
});
