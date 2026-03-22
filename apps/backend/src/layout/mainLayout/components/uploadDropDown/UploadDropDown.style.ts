import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token, cx, prefixCls }) => {
  const popover_content = cx(css`
    /* 防止tab页面下的弹窗挡住导入导出的popover */
    z-index: 9999;

    .${prefixCls}-popover-inner {
      padding: 0;
    }
  `);

  const tab_header = cx(css`
    .${prefixCls}-tabs-nav-wrap {
      background: linear-gradient(
        to bottom,
        rgb(215, 234, 255),
        rgb(255, 255, 255)
      );
      padding: 10px; /* Add padding here */
      box-sizing: border-box; /* Ensure padding doesn't affect overall width */
    }
  `);

  return {
    popover_content,
    tab_header,
  };
});
