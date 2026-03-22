import { Splitter, type SplitterProps } from 'antd';
import { createRoot } from 'react-dom/client';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { IconCollapse } from '../verticalSplitPane/IconCollapse';
import { createStyles } from 'antd-style';
import clsx from 'clsx';
import { TABLE_RESIZE_TAG } from '@slt/utils';

type CollapsibleSplitterProps = {
  splitterProps?: SplitterProps;
  /** 用于缓存的id（tableId），保证唯一性 */
  cacheId: string;
  /**
   * 初始布局比例
   * @default '[60%, 40%]'
   */
  defaultSizes?: (string | number)[];
  /**
   * 最小布局比例
   * @default '[40%, 30%]'
   */
  defaultMins?: string[];
  /** 上/左组件 */
  firstPane: ReactNode;
  firstPaneClassName?: string;
  /** 右/下组件 */
  secondPane: ReactNode;
  secondPaneClassName?: string;
  setResizeSizes?: Dispatch<React.SetStateAction<(string | number)[]>>;
};

const DEFAULT_SPLITTER_SIZES = ['60%', '40%'];
const DEFAULT_SPLITTER_MINS = ['40%', '30%'];

const getResizeTag = (stamp: string) => {
  const resizeTag = localStorage.getItem(stamp);
  if (resizeTag) {
    return JSON.parse(resizeTag) as (number | string)[];
  }
  return null;
};

export const CollapsibleSplitter = (props: CollapsibleSplitterProps) => {
  const {
    splitterProps,
    firstPane,
    firstPaneClassName,
    secondPane,
    secondPaneClassName,
    cacheId,
    defaultSizes = DEFAULT_SPLITTER_SIZES,
    defaultMins = DEFAULT_SPLITTER_MINS,
    setResizeSizes,
  } = props;
  const {
    layout = 'vertical',
    className,
    ...restSplitterProps
  } = splitterProps || {};
  const { styles, cx } = useStyles();

  const resizeStamp = useMemo(
    () => cacheId + location.pathname + TABLE_RESIZE_TAG,
    [cacheId],
  );

  const [splitterSizes, setSplitterSizes] = useState<(number | string)[]>(
    getResizeTag(resizeStamp) || defaultSizes,
  );

  // 展开/收起状态（默认是展开的状态false）
  const [collapsed, setCollapsed] = useState(
    getResizeTag(resizeStamp)?.[1] === 0 ? true : false,
  );

  const handleResize = useCallback((sizes: (number | string)[]) => {
    // NOTE:拖动限制了底部最小高度为30%，所以拖动不能让sizes[1]变为0，只有收起才能
    setSplitterSizes((oldSizes) => {
      if (oldSizes[1] === 0) {
        return DEFAULT_SPLITTER_SIZES;
      } else {
        return sizes;
      }
    });
  }, []);

  const saveResizeTag = useCallback(
    (sizes: (number | string)[]) => {
      const oldTag = getResizeTag(resizeStamp);
      if (oldTag && oldTag[1] === 0) {
        setResizeSizes?.(DEFAULT_SPLITTER_SIZES);
        localStorage.setItem(
          resizeStamp,
          JSON.stringify(DEFAULT_SPLITTER_SIZES),
        );
      } else {
        setResizeSizes?.(sizes);
        localStorage.setItem(resizeStamp, JSON.stringify(sizes));
      }
    },
    [resizeStamp, setResizeSizes],
  );

  const handleCollapsible = useCallback(() => {
    const oldTag = getResizeTag(resizeStamp);
    if (!oldTag) {
      handleResize(['100%', 0]);
      saveResizeTag(['100%', 0]);
      setCollapsed(true);
      return;
    }
    if (oldTag[1] === 0) {
      handleResize(DEFAULT_SPLITTER_SIZES);
      saveResizeTag(DEFAULT_SPLITTER_SIZES);
      setCollapsed(false);
    } else {
      handleResize(['100%', 0]);
      saveResizeTag(['100%', 0]);
      setCollapsed(true);
    }
  }, [resizeStamp, handleResize, saveResizeTag]);

  const splitterBar = useMemo(() => {
    return (
      <div
        className={cx(styles.collapsibleStatusIcon, {
          'bottom-0 translate-x-[-50%] rotate-180': collapsed, // 列表的上下收起展开时整个按钮会翻转，所以icon无需通过collapsed翻转
          // 'top-0': !collapsed,
        })}
        title={`${collapsed ? '展开' : '收起'}`}
        onClick={handleCollapsible}
      >
        <IconCollapse collapsed vertical={false} />
      </div>
    );
  }, [cx, styles.collapsibleStatusIcon, collapsed, handleCollapsible]);

  useEffect(() => {
    const oldTag = getResizeTag(resizeStamp);
    if (oldTag && setResizeSizes) {
      setResizeSizes?.(oldTag);
    } else {
      setResizeSizes?.(defaultSizes);
    }
  }, [setResizeSizes, resizeStamp, defaultSizes]);

  useEffect(() => {
    if (secondPane) {
      setSplitterSizes(getResizeTag(resizeStamp) || defaultSizes);
    } else {
      setSplitterSizes(['100%', 0]);
    }
  }, [defaultSizes, resizeStamp, secondPane]);

  // useEffect(() => {
  //   const splitterRef = document.querySelector(
  //     `#${cacheId} .${cx(styles.collapsibleSplitter)}`,
  //   );

  //   if (!splitterRef || splitterRef?.children?.length <= 1) {
  //     return;
  //   }

  //   const splitterBarName = `${location.pathname.replace(/\//g, '')}_splitter_bar_${cacheId}`;

  //   let splitter_bar_icon_div = document.querySelector(splitterBarName);
  //   if (!splitter_bar_icon_div) {
  //     splitter_bar_icon_div = document.createElement('div');
  //     splitter_bar_icon_div.className = splitterBarName;
  //   }

  //   const root = createRoot(splitter_bar_icon_div);
  //   root.render(SplitterBar);
  //   const bar = splitterRef.children[1];
  //   bar.appendChild(splitter_bar_icon_div);
  //   return () => {
  //     root.unmount();
  //   };
  // }, [cx, styles.collapsibleSplitter, SplitterBar, cacheId]);

  return (
    <Splitter
      layout={layout}
      style={{ height: '100%' }}
      onResize={handleResize}
      onResizeEnd={saveResizeTag}
      className={clsx('relative', className, cx(styles.collapsibleSplitter))}
      {...restSplitterProps}
    >
      <Splitter.Panel
        size={splitterSizes[0]}
        min={defaultMins[0]}
        className={firstPaneClassName}
      >
        {firstPane}
      </Splitter.Panel>
      {secondPane ? (
        <Splitter.Panel
          size={splitterSizes[1]}
          min={defaultMins[1]}
          className={secondPaneClassName}
        >
          {splitterBar}
          {secondPane}
        </Splitter.Panel>
      ) : null}
    </Splitter>
  );
};

const useStyles = createStyles(({ prefixCls, token, css }) => ({
  collapsibleSplitter: css`
    .${prefixCls}-splitter-bar .${prefixCls}-splitter-bar-dragger {
      &::before {
        background-color: ${token.colorBorderSecondary};
      }

      &::after {
        width: 0 !important;
        height: 0 !important;
      }
    }
  `,
  collapsibleStatusIcon: css`
    cursor: pointer;
    position: absolute;
    left: 50%;
    z-index: 99;
  `,
}));
