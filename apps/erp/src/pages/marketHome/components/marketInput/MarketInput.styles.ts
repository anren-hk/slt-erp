import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => ({
  autoComplete: css`
    width: 584px;
    height: auto;

    .${prefixCls}-select-selection-search {
      display: flex;
      justify-content: center;
    }
  `,
  input: css`
    width: 584px;
    height: 44px;
    border-radius: 20px;
    padding: 6px 5px 6px 20px;
  `,
  inputPrefix: css`
    color: ${token.colorPrimary};
    font-weight: 500;
    font-size: 16px;
  `,
}));
