import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  container: css`
    height: 100%;
    background-color: ${token.colorBgLayout};
  `,
  checkAllSpace: css`
    background-color: ${token.colorWhite};
    padding: ${token.paddingSM}px;
  `,
  actionContainer: css`
    background-color: ${token.colorWhite};
    padding: ${token.paddingXS}px ${token.paddingSM}px;
  `,
  checkboxHeader: css`
    display: inline-block;
    text-align: center;
    padding: 6px 0;
    background-color: ${token.colorFillAlter};
  `,
  checkboxBlockOdd: css`
    border-right: 1px solid ${token.colorSplit};
    border-bottom: 1px solid ${token.colorSplit};
  `,
  checkboxBlockEven: css`
    border-bottom: 1px solid ${token.colorSplit};
  `,
  checkboxArea: css`
    padding: ${token.paddingSM}px;
  `,
  checkboxItem: css`
    width: 100%;
    padding: ${token.paddingXXS}px ${token.paddingSM}px;
    cursor: pointer;
  `,
  activeMenu: css`
    background-color: ${token.colorPrimaryBg};
    cursor: pointer;
  `,
}));
