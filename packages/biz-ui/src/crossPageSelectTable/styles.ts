import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => {
  return {
    selectedList: css`
      .ant-list-header {
        position: sticky;
        top: 0;
        left: 0;
        right: 0;
        z-index: 10 !important;
        background-color: white !important;
      }
    `,
    selected_btn: css`
      position: absolute;
      top: 50%;
      transform: translate(-50px, 0);
      padding-left: 6px;
      width: 50px;
      height: 40px;
      border-start-start-radius: 20px;
      border-end-start-radius: 20px;
      cursor: pointer;
      font-size: 13px;
      line-height: 40px;
      background-color: ${token.colorWhite};
      box-shadow:
        -2px 3px 5px rgb(0, 0, 0, 0.1),
        0 -2px 4px rgb(0, 0, 0, 0.06);
    `,
    selected_badge: css`
      position: absolute;
      top: -26px;
      right: 1px;
      height: 16px;
      border-radius: ${token.sizeXS}px;
      border: 1px solid ${token.colorWhite};
      background-color: ${token.red5};
      padding: 0 5px;
    `,
  };
});
