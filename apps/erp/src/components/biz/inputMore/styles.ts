import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  wrapper: css`
    width: 100%;
  `,
  input: css`
    .ant-input-group-addon {
      width: 30px;
      padding: 0 4px;
      cursor: pointer;
      background: ${token.colorBgContainer};
      border-color: ${token.colorBorder};
      color: ${token.colorTextSecondary};

      &:hover {
        color: ${token.colorPrimary};
      }
    }
  `,
  suffix: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 100%;
    cursor: pointer;
    color: ${token.colorTextSecondary};
    transition: all 0.3s;

    &:hover {
      color: ${token.colorPrimary};
    }

    .anticon {
      font-size: 16px;
    }
  `,
}));
