import { zeroNumber } from '@slt/utils';
import { useState, useEffect, useRef, useCallback } from 'react';

type ViewportHeightOptions = {
  /** 需要减去的像素值，默认为 0 */
  offset?: number;
  /** 节流延迟时间，默认为 0 */
  delay?: number;
  /** 最小高度 */
  minHeight?: number;
};

/**
 * 自定义 Hook：用于计算视口高度减去特定偏移量后的值
 * @param offset 需要减去的像素值，默认为 0
 * @param delay 节流延迟时间，默认为 0
 */
export const useViewportHeight = (options: ViewportHeightOptions) => {
  const {
    offset = zeroNumber,
    delay = zeroNumber,
    minHeight = zeroNumber,
  } = options;
  const [height, setHeight] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  const updateHeight = useCallback(() => {
    const newHeight = window.innerHeight - offset;
    setHeight(Math.max(minHeight, newHeight));
  }, [offset, minHeight]);

  useEffect(() => {
    updateHeight();

    const handleResize = () => {
      // 如果有延迟，进行节流
      if (delay > 0) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        timerRef.current = setTimeout(() => {
          window.requestAnimationFrame(updateHeight);
        }, delay);
      } else {
        // 无延迟直接更新，但在 RAF 中执行以避免阻塞渲染
        window.requestAnimationFrame(updateHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [updateHeight, delay]);

  return height;
};
