import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token, cx, prefixCls }) => {
  const markReadButton = cx(css`
    display: none; /* 默认隐藏按钮 */
    margin-right: 10px;
  `);

  return {
    content_item: css`
      display: flex;
      align-items: center;
      width: 100%;
      height: 70px;
      transition: 0.3s ease;
      &:hover {
        background: rgb(242, 242, 242);
        /* 在悬停时，显示 markReadButton */
        .${markReadButton} {
          display: block;
          transition: 0.3s ease;
        }
      }
    `,
    markReadButton,
  };
});
