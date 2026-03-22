import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, prefixCls }) => ({
  drawer_root: css`
    /* 防止tab页面下的弹窗挡住消息中心的drawer */
    .${prefixCls}-drawer-mask {
      z-index: 9998;
    }
    .${prefixCls}-drawer-content-wrapper {
      z-index: 9999;
    }
  `,
  drawer_padding: css`
    /* drawer内置padding置为0 */
    .${prefixCls}-drawer-body {
      padding: 0;
    }
    .${prefixCls}-drawer-header {
      background: linear-gradient(
        to bottom,
        rgb(215, 234, 255),
        rgb(255, 255, 255)
      );
    }
  `,
  drawer_left: css`
    padding-top: 4px;
  `,

  drawer_right: css`
    flex: 3;
    height: 100%;
    padding-right: 16px;
  `,

  tab_align: css`
    height: 100%;

    .${prefixCls}-tabs-tab {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    /* Hover 时的样式 */
    .${prefixCls}-tabs-tab:hover {
      background-color: #f0f0f0; /* 鼠标悬停时的背景色 */
      border-color: #1890ff; /* 鼠标悬停时的边框颜色 */
      color: #1890ff; /* 鼠标悬停时的文字颜色 */
    }

    /* 点击时的样式（激活时） */
    .${prefixCls}-tabs-tab-active {
      background-color: rgb(232, 243, 255); /* 点击时的背景色 */
      color: white; /* 点击时文字的颜色 */
      border-color: #1890ff; /* 点击时的边框颜色 */
    }
  `,
  spinNestedLoading: css`
    .ant-spin-container {
      height: 100%;
    }
    height: 100%;
  `,
  custom_badge: css`
    .${prefixCls}-badge-count {
      padding: 0 2px;
      min-width: 24px;
      height: 15px;
      line-height: 15px;
    }
  `,
}));
