import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    contact_setting: css`
      width: 100%;
      height: 100%;
      overflow: hidden;

      & > .${prefixCls}-spin-nested-loading {
        width: 100%;
        height: 100%;

        .${prefixCls}-spin-container {
          width: 100%;
          height: 100%;
        }
      }
    `,
    contact_setting_content: css`
      width: 100%;
      overflow-x: hidden;
      overflow-y: auto;
    `,
    contact_setting_footer: css`
      padding: ${token.paddingSM}px;
      border-top: 1px solid ${token.colorBorderSecondary};
      background: ${token.colorWhite};
    `,
  };
});
