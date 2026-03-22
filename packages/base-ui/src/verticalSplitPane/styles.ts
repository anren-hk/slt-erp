import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => {
  return {
    paneContainer: css`
      .Pane2 {
        // 为了解决浏览器宽度改变时，table宽度异常的问题
        width: 1px;
      }

      .Resizer {
        /* 解决在弹窗中分隔线高度未撑开的问题 */
        height: unset !important;
      }
    `,
  };
});
