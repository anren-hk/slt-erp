import type { ReactNode } from 'react';
import type { LeftSidebarConfig } from './components/operationGuideLeftSidebar';

/** 文档项 */
export interface DocumentItem {
  /** 文档标题 */
  title: string;
  /** 文档链接或点击事件 */
  href?: string;
  onClick?: () => void;
}

/** 文档分组 */
export interface DocumentGroup {
  /** 分组标题 */
  title: string;
  /** 分组图标（IconFont 图标名称） */
  icon?: string;
  /** 文档列表 */
  items: DocumentItem[];
}

/** 关系图区域配置 */
export interface DiagramSection {
  /** 关系图内容（可以传图片或ReactNode） */
  content: ReactNode;
}

/** 文档区域配置 */
export interface DocumentSection {
  /** 区域标题（如"常用操作文档"、"常见问题答疑"），支持字符串或包含背景图URL的对象 */
  title: string | { text?: string; backgroundImageUrl: string };
  /** 该区域的文档分组列表 */
  groups: DocumentGroup[];
}

/** 右侧边栏配置 */
export interface RightSidebarConfig {
  /** 关系图区域列表（支持多个独立的关系图区域） */
  diagramSections?: DiagramSection[];
  /** 文档区域列表（支持多个独立的文档区域） */
  documentSections?: DocumentSection[];
}

/** 操作指引布局组件Props */
export interface OperationGuideLayoutProps {
  /** 左侧内容配置（可选，支持多个区域，每个区域包含 title 和 content） */
  leftSidebar?: LeftSidebarConfig;
  /** 右侧内容配置（占据剩余屏幕空间） */
  rightSidebar?: RightSidebarConfig;
  /** 自定义样式类名 */
  className?: string;
}
