import { createFromIconfontCN } from '@ant-design/icons';

/**
 * iconfont的图标库
 */
export const IconFont = createFromIconfontCN({
  scriptUrl: '//at.alicdn.com/t/c/font_4723626_somajk3edxc.js',
});

export type IconFontType = typeof IconFont;
