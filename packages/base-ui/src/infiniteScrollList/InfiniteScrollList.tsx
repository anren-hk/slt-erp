import { defaultPagination, type CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useMount } from 'ahooks';
import { clsx } from 'clsx';
import { isNil, throttle } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { FullSpin } from '../fullSpin/FullSpin';
import {
  defaultEstimateHeight,
  defaultGap,
  defaultOverScan,
  defaultThreshold,
  scrollThrottleTime,
} from './constants';
import { LoadingPlaceholder } from './LoadingPlaceholder';
import type { InfiniteScrollListProps } from './types';

import { ListItem } from './ListItem';

/**
 * @description 无限下拉加载虚拟列表
 * @author anye
 * @date 2024-12-03
 */
export const InfiniteScrollList = <DataType extends CommonRecord>(
  props: InfiniteScrollListProps<DataType>,
) => {
  const {
    className: rootClassName,
    style: rootStyle,
    listClassName,
    containerClassName,
    containerStyle: pContainerStyle,
    requestConfig,
    renderItem,
    header,
    footer,
    estimateHeight = defaultEstimateHeight,
    pageSize = defaultPagination.pageSize,
    threshold = defaultThreshold,
    gap = defaultGap,
    overscan = defaultOverScan,
  } = props;
  const { api, method, extraParams, beforeData } = requestConfig;

  const [data, setData] = useState<DataType[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const currentPageRef = useRef<number>(defaultPagination.current);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  const estimateSize = useCallback(() => {
    return estimateHeight;
  }, [estimateHeight]);

  const { getTotalSize, measureElement, getVirtualItems } = useVirtualizer({
    count: hasMore ? data.length + 1 : data.length,
    getScrollElement: () => rootRef.current,
    estimateSize,
    overscan,
  });

  const containerStyle = useMemo((): CSSProperties => {
    return {
      ...pContainerStyle,
      height: `${getTotalSize()}px`,
    };
  }, [getTotalSize, pContainerStyle]);

  const listStyle = useMemo((): CSSProperties => {
    return {
      transform: `translateY(${getVirtualItems()[0]?.start ?? 0}px)`,
    };
  }, [getVirtualItems]);

  /** 加载数据 */
  const loadData = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) {
      return;
    }

    loadingRef.current = true;
    setLoading(true);

    try {
      const { url } = typeof api === 'function' ? api() : api;
      const params = {
        ...extraParams,
        page: currentPageRef.current,
        pageSize,
      };

      // 处理请求参数
      const formatParams = beforeData?.beforeSearchData?.(params) ?? params;

      const { success, data } = await net.fetch<DataType>({
        url,
        method,
        data: formatParams,
      });

      if (success && data) {
        const { list, page, totalPage } = data;
        const formatList = beforeData?.beforeListData?.(list, data) ?? list;
        const more = page < totalPage;

        hasMoreRef.current = more;
        currentPageRef.current = currentPageRef.current + 1;
        setData((prev) => [...prev, ...formatList]);
        setHasMore(more);
      }
    } catch {
      // 请求失败
    }

    loadingRef.current = false;
    setLoading(false);
  }, [api, beforeData, extraParams, method, pageSize]);

  // 优化滚动处理
  const handleScroll = useCallback(() => {
    if (loadingRef.current || !hasMoreRef.current) {
      return;
    }

    requestAnimationFrame(() => {
      const scrollElement = rootRef.current;
      if (!scrollElement) {
        return;
      }

      const scrollBottom = scrollElement.scrollTop + scrollElement.clientHeight;

      if (scrollElement.scrollHeight - scrollBottom <= threshold) {
        loadData();
      }
    });
  }, [loadData, threshold]);

  useEffect(() => {
    const scrollElement = rootRef.current;
    if (!scrollElement) {
      return;
    }

    const throttledScroll = throttle(handleScroll, scrollThrottleTime);
    scrollElement.addEventListener('scroll', throttledScroll);

    return () => {
      scrollElement.removeEventListener('scroll', throttledScroll);
    };
  }, [handleScroll]);

  useMount(() => {
    loadData();
  });

  return (
    <div
      className={clsx(
        twMerge('virtual-list w-full overflow-auto contain-strict'),
        rootClassName,
      )}
      style={rootStyle}
      ref={rootRef}
    >
      {!isNil(header) ? <Fragment>{header}</Fragment> : null}

      <div
        className={twMerge('relative w-full', containerClassName)}
        style={containerStyle}
      >
        <div
          className={clsx(
            twMerge('absolute left-0 top-0 w-full'),
            listClassName,
          )}
          ref={listRef}
          style={listStyle}
        >
          {getVirtualItems().map(({ key, index }) => {
            const isLoaderRow = index > data.length - 1;
            const item = data[index];

            return (
              <Fragment key={key}>
                {isLoaderRow ? (
                  <LoadingPlaceholder hasMore={hasMore} />
                ) : (
                  <ListItem
                    item={item}
                    index={index}
                    gap={gap}
                    renderItem={renderItem}
                    measureRef={measureElement}
                  />
                )}
              </Fragment>
            );
          })}

          {!isNil(footer) ? <Fragment>{footer}</Fragment> : null}
        </div>

        <FullSpin spinning={loading} />
      </div>
    </div>
  );
};
