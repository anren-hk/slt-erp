import { type ReactNode, useMemo, useState } from 'react';
import SplitPane, { type SplitPaneProps } from 'react-split-pane';
import { useVerticalSplitPane } from './useVerticalSplitPane';
import { IconCollapse } from './IconCollapse';
import { useStyles } from './styles';
// import { IconFont } from '../iconFont/IconFont';

type Props = {
  /** 左侧组件，你可以放置任意 react 组件 */
  leftContext: ReactNode;
  /** 右侧组件，你可以放置任意 react 组件 */
  rightContext: ReactNode;
  /**
   * 其他 react-split-pane 参数，例如初始位置，最小尺寸等
   * [react-split-pane](https://github.com/tomkp/react-split-pane)
   */
  config?: SplitPaneProps;
  /**展开/收起状态改变 */
  onCollapsedChange?: (value: boolean) => void;
};

/**
 * VerticalSplitPane 是一个左右拆分且可以资源调整两边大小的布局组件
 *
 * ! ==注意需要给父组件设置具体的高度==
 *
 * @param leftContent 左侧组件，你可以放置任意 react 组件
 * @param rightContent 右侧组件，你可以放置任意 react 组件
 * @param config SplitPane的配置，你可以覆盖默认配置，例如设置初始位置，最小尺寸等
 *
 * @example
 * ```jsx
 * import { VerticalSplitPane } from './VerticalSplitPane';
 *
 * export function App() {
 *   const leftContent = <div>左边的内容</div>
 *   const rightContent = <div>右边的内容</div>
 *
 *   return (
 *    <div className={'h-[300px] w-full flex'}>
 *      <VerticalSplitPane leftContext={leftContent} rightContext={rightContent} />
 *    </div>
 *   );
 * }
 * ```
 *
 */
export const VerticalSplitPane = (props: Props) => {
  // props
  const { leftContext, rightContext, config, onCollapsedChange } = props;
  // states
  const [collapsed, setCollapsed] = useState(false);

  const verticalSplitPaneConfig = useMemo<SplitPaneProps>(() => {
    return { size: collapsed ? 0 : undefined, ...config };
  }, [collapsed, config]);

  const { splitPaneConfig, draggingPanelStyle } = useVerticalSplitPane(
    verticalSplitPaneConfig,
  );

  const { cx } = useStyles();

  return (
    <SplitPane {...splitPaneConfig}>
      <div className={cx('h-full w-full', draggingPanelStyle)}>
        {leftContext}
      </div>
      <div className={cx('h-full w-full', draggingPanelStyle)}>
        <div
          className={cx('absolute top-1/2 z-50 cursor-pointer', '-left-[2px]')}
          title={`${collapsed ? '收起' : '展开'}`}
          onClick={() => {
            const value = !collapsed;
            setCollapsed(value);
            onCollapsedChange?.(value);
          }}
        >
          <IconCollapse collapsed={collapsed} />
        </div>
        {rightContext}
      </div>
    </SplitPane>
  );
};
