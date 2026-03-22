import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => ({
  no_image_space: css`
    background-color: ${token.colorBgContainerDisabled};
    width: 84px;
    height: 84px;
    border: 1px solid;
    border-color: ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusOuter}px;
    cursor: not-allowed;
    span {
      color: ${token.colorTextDisabled};
    }
  `,
}));

export default useStyles;
