import type { CSSProperties, ReactNode } from 'react';

export type TypographyListProps = {
  /**
   * 指定列表类型
   * @default bullet
   */
  listType?: 'bullet' | 'ordered';
  dataSource: TypographyListChildrenType;

  className?: string;
  style?: CSSProperties;
  /**
   * 每一列的样式
   */
  rowClassName?: string;

  /** 加粗 @default false */
  strong?: boolean;
  /** 是否斜体 @default false */
  italic?: boolean;
  /** 禁用文本 @default false */
  disabled?: boolean;
  /** 文本类型 */
  textType?: 'secondary' | 'success' | 'warning' | 'danger';
};

type NestedStringList = (ReactNode | NestedStringList)[];

export type TypographyListChildrenType = NestedStringList;

export type TypographyListUIProps = {
  renderListConfig: RenderListConfigType[];
} & Omit<TypographyListProps, 'dataSource' | 'listType'>;

export type RenderListConfigType = {
  /** 索引 */
  indexedNode: ReactNode;
  /** 索引宽度 */
  indexedNodeWidth: number;
  /** 内容 */
  contentNode?: ReactNode;
  key: string | number;
};

/** 索引渲染配置 */
export type IndexedNodeConfig = {
  type: string;
  generateUtils?: (index: number) => ReactNode;
};
