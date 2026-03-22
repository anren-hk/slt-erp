import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token, cx, prefixCls }) => {
  const popover_content = cx(css`
    /* 防止tab页面下的弹窗挡住导入导出的popover */
    z-index: 9999;

    .${prefixCls}-popover-inner {
      padding: 0;
    }
    .${prefixCls}-tabs-nav-wrap {
      background: linear-gradient(
        to bottom,
        rgb(215, 234, 255),
        rgb(255, 255, 255)
      );
      padding: 10px 10px 0px 10px; /* Add padding here */
      box-sizing: border-box; /* Ensure padding doesn't affect overall width */

      border-bottom: 1px solid ${token.colorBorderSecondary};
    }
  `);

  const custom_badge = css`
    .${prefixCls}-badge-count {
      padding: 0 2px;
      min-width: 24px;
      height: 15px;
      line-height: 15px;
    }
  `;

  return {
    popover_content,
    custom_badge,
  };
});
