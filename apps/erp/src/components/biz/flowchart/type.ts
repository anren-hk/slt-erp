import type { MouseEvent } from 'react';

export type FlowchartNodeProps = {
  /**
   * 节点相对于底图x坐标
   */
  x: number;
  /**
   * 节点相对于底图y坐标
   */
  y: number;
  /**
   * 叠加场景时，需要设置 z-index
   */
  zIndex?: number;
} & (
  | {
      type: 'link';
      text: string;
      /**
       * 目标路由
       */
      navigateConfig?: {
        to: string;
        options?: {
          replace?: boolean;
          name?: MainTab['name'];
          search?: MainTab['search'];
          tabSearch?: MainTab['tabSearch'];
          refresh?: MainTab['refresh'];
          canBack?: boolean;
        };
      };
      /**
       * 自定义跳转
       */
      customNavigate?: (e: MouseEvent) => void;
      /**
       * 文本的最大宽度（单位：px），超过此宽度时会自动换行
       */
      maxWidth?: number;
    }
  | {
      type: 'node';
      render: () => React.ReactNode;
    }
);

export interface FlowchartProps {
  /**
   * 底图标准宽度
   */
  w: number;
  /**
   * 底图标准高度
   */
  h: number;
  /**
   * 底图 url
   * 底图可使用两倍图，但是 node 的坐标位置是基于底图的 1 倍图
   */
  baseImage: string;
  wrapperClassName?: string;
  /**
   * 节点列表
   */
  nodes: FlowchartNodeProps[];
}
