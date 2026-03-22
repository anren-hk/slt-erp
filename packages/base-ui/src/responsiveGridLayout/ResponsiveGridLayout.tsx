import type { CommonRecord } from '@slt/base-utils';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Empty, Spin } from 'antd';
import { clsx } from 'clsx';
import { isNil, throttle } from 'lodash-es';
import type { CSSProperties } from 'react';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useResizeDetector, type ResizePayload } from 'react-resize-detector';
import { twMerge } from 'tailwind-merge';
import {
  defaultEstimateHeight,
  defaultGap,
  defaultOverScan,
  scrollThrottleTime,
} from './constants';
import { GridItem } from './GridItem';
import type {
  ResponsiveGridLayoutProps,
  UseResponsiveItemWidthProps,
} from './types';
import { useResponsiveItemWidth } from './useResponsiveItemWidth';
import { marketEmptyImgUrl } from '@slt/utils';

const ResponsiveGridLayoutComponent = <DataType extends CommonRecord>(
  props: ResponsiveGridLayoutProps<DataType>,
) => {
  const {
    className,
    containerClassName,
    containerStyle: pContainerStyle,
    footerContainerStyle,
    gridClassName,
    minItemWidth,
    itemGap = defaultGap,
    complementWhenInsufficient = true,
    columnsCount: propColumnsCount,
    style: rootStyle,
    dataSource,
    rowKey,
    header,
    footer,
    estimateHeight = defaultEstimateHeight,
    overscan = defaultOverScan,
    isLoading,
    renderItem,
    ...restProps
  } = props;

  // 存储计算得到的实际列数
  const [calculatedColumnsCount, setCalculatedColumnsCount] = useState(
    propColumnsCount || 1,
  );

  const gridRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const { itemWidth } = useResponsiveItemWidth({
    containerRef: gridRef,
    gap: itemGap,
    ...(propColumnsCount
      ? { columnsCount: propColumnsCount }
      : { minItemWidth }),
  } as UseResponsiveItemWidthProps);

  const { height: footerHeight, ref: footerRef } = useResizeDetector();

  // 计算实际的列数
  const onContainerResize = useCallback(
    (payload: ResizePayload) => {
      const { width } = payload;

      if (propColumnsCount) {
        setCalculatedColumnsCount(propColumnsCount);
        return;
      }

      if (!width || !minItemWidth) {
        return;
      }

      const columns = Math.floor((width + itemGap) / (minItemWidth + itemGap));
      setCalculatedColumnsCount(Math.max(1, columns));
    },
    [itemGap, minItemWidth, propColumnsCount],
  );

  useResizeDetector({
    targetRef: gridRef,
    onResize: onContainerResize,
  });

  const getRowKey = useCallback(
    (item: DataType, index: number | undefined) => {
      const key: string =
        typeof rowKey === 'function' ? rowKey(item, index) : rowKey;
      return item[key];
    },
    [rowKey],
  );

  const estimateSize = useCallback(() => {
    return estimateHeight;
  }, [estimateHeight]);

  // 计算实际需要的行数
  const rowCount = useMemo(() => {
    if (!dataSource?.length) {
      return 0;
    }
    return Math.ceil(dataSource.length / calculatedColumnsCount);
  }, [dataSource?.length, calculatedColumnsCount]);

  const getScrollElement = useCallback(() => {
    return parentRef.current;
  }, []);

  const { getTotalSize, getVirtualItems, measureElement } = useVirtualizer({
    count: rowCount,
    getScrollElement,
    estimateSize,
    overscan,
  });

  const handleScroll = useCallback(() => {
    requestAnimationFrame(() => {
      // 可以添加自定义滚动逻辑
    });
  }, []);

  const containerStyle = useMemo((): CSSProperties => {
    return {
      ...pContainerStyle,
      height: `${getTotalSize()}px`,
    };
  }, [getTotalSize, pContainerStyle]);

  const gridStyle = useMemo<CSSProperties>(() => {
    const commonStyle: CSSProperties = {
      transform: `translateY(${getVirtualItems()[0]?.start ?? 0}px)`,
      paddingBottom: footerHeight,
      gap: itemGap,
    };

    if (!dataSource?.length) {
      return commonStyle;
    }

    // 如果传入了固定列数且大于0,则使用固定列数
    if (propColumnsCount && propColumnsCount > 0) {
      return {
        ...commonStyle,
        gridTemplateColumns: `repeat(${propColumnsCount}, 1fr)`,
      };
    } else {
      const rule = complementWhenInsufficient ? 'auto-fill' : 'auto-fit';
      return {
        ...commonStyle,
        gridTemplateColumns: `repeat(${rule}, minmax(${minItemWidth}px, 1fr))`,
      };
    }
  }, [
    dataSource?.length,
    getVirtualItems,
    footerHeight,
    itemGap,
    propColumnsCount,
    complementWhenInsufficient,
    minItemWidth,
  ]);

  const virtualItems = useMemo(() => {
    if (!dataSource?.length) {
      return (
        <div className="rounded-lg bg-white py-ms">
          <Empty image={marketEmptyImgUrl} />
        </div>
      );
    }

    return getVirtualItems().map((virtualRow) => {
      const startIndex = virtualRow.index * calculatedColumnsCount;
      const endIndex = Math.min(
        startIndex + calculatedColumnsCount,
        dataSource.length,
      );

      return (
        <Fragment key={virtualRow.key}>
          {dataSource.slice(startIndex, endIndex).map((item, colIndex) => {
            const key = getRowKey(item, startIndex + colIndex);
            return (
              <GridItem
                key={key}
                item={item}
                width={itemWidth}
                renderItem={renderItem}
                measureRef={measureElement}
              />
            );
          })}
        </Fragment>
      );
    });
  }, [
    calculatedColumnsCount,
    dataSource,
    getRowKey,
    getVirtualItems,
    itemWidth,
    measureElement,
    renderItem,
  ]);

  useEffect(() => {
    const scrollElement = parentRef.current;
    if (!scrollElement) {
      return;
    }

    const throttledScroll = throttle(handleScroll, scrollThrottleTime);
    scrollElement.addEventListener('scroll', throttledScroll);

    return () => {
      scrollElement.removeEventListener('scroll', throttledScroll);
    };
  }, [handleScroll]);

  return (
    <div
      ref={parentRef}
      className={twMerge(
        'virtual-list w-full overflow-y-auto overflow-x-clip contain-strict',
        className,
      )}
      style={rootStyle}
    >
      {!isNil(header) ? <Fragment>{header}</Fragment> : null}

      <div
        className={twMerge('relative w-full', containerClassName)}
        style={containerStyle}
      >
        <div
          {...restProps}
          ref={gridRef}
          className={clsx(
            'absolute left-0 top-0 grid w-full scroll-smooth',
            gridClassName,
          )}
          style={gridStyle}
        >
          {virtualItems}

          {!isNil(footer) ? (
            <div
              className="absolute bottom-0 left-0 w-full flex-none"
              style={footerContainerStyle}
              ref={footerRef}
            >
              {footer}
            </div>
          ) : null}

          {isLoading ? (
            <div
              className="absolute left-0 right-0 top-0 flex items-center justify-center rounded-lg bg-white/40"
              style={{ bottom: footerHeight }}
            >
              <Spin spinning />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/**
 * 响应式栅格布局，支持两种模式：
 * - 固定列数模式 (columnsCount)
 * - 最小宽度自适应模式 (minItemWidth)
 */
export const ResponsiveGridLayout = memo(ResponsiveGridLayoutComponent) as <
  DataType extends CommonRecord,
>(
  props: ResponsiveGridLayoutProps<DataType>,
) => ReturnType<typeof ResponsiveGridLayoutComponent<DataType>>;
