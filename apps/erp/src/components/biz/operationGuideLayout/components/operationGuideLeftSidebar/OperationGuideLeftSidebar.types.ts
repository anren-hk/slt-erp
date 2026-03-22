import type { ReactNode } from 'react';

/** 左侧边栏区域配置 */
export interface LeftSidebarSection {
  /** 区域标题（可选，不传则不显示标题，可以传字符串或组件） */
  title?: string | ReactNode;
  /** 区域内容 */
  content: ReactNode;
  /** 区域背景图（可选，传入图片URL作为背景） */
  backgroundImage?: string;
  /** 是否为多标签场景（可选，如果内容是 Tabs 组件且包含多个标签，设置为 true，背景图会应用到 tab 内容区域而不是整个 section） */
  isTabs?: boolean;
}

/** 左侧边栏配置 */
export interface LeftSidebarConfig {
  /** 区域列表（支持多个自定义区域） */
  sections?: LeftSidebarSection[];
}
