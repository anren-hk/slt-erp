import { useCallback, useState } from 'react';
import { useResizeDetector, type ResizePayload } from 'react-resize-detector';
import type {
  UseResponsiveItemWidthProps,
  UseResponsiveItemWidthReturn,
} from './types';

/** 动态计算容器中每个item的宽度 */
export const useResponsiveItemWidth = (
  props: UseResponsiveItemWidthProps,
): UseResponsiveItemWidthReturn => {
  const { containerRef, gap = 0, minItemWidth, columnsCount } = props;

  const [itemWidth, setItemWidth] = useState(minItemWidth || 0);

  const onResize = useCallback(
    (payload: ResizePayload) => {
      const { width } = payload;

      if (containerRef.current) {
        const containerWidth = width || containerRef.current.offsetWidth;

        // 如果传入了固定列数且大于0,则使用固定列数计算
        const itemsPerRow = columnsCount
          ? columnsCount
          : Math.floor((containerWidth + gap) / ((minItemWidth || 0) + gap));

        const newWidth = (containerWidth - itemsPerRow * gap) / itemsPerRow;
        setItemWidth(newWidth);
      }
    },
    [containerRef, gap, minItemWidth, columnsCount],
  );

  useResizeDetector({
    onResize,
    targetRef: containerRef,
  });

  return { itemWidth };
};
