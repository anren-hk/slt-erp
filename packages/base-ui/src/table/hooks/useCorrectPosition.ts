import { useEffect, useRef } from 'react';

interface TableRef {
  nativeElement: HTMLTableElement;
  scrollTo: (config: { index?: number; key?: React.Key; top?: number }) => void;
}

/**
 * 修改虚拟表格表头和表体错位问题
 */

export const useCorrectPosition = (virtual?: boolean) => {
  const tableRef = useRef<TableRef>(null);

  useEffect(() => {
    let target: HTMLDivElement | undefined = undefined;
    let rafId: NodeJS.Timeout | undefined;

    const correctPosition = (e: Event) => {
      // 取消之前的 requestAnimationFrame
      if (rafId) {
        clearTimeout(rafId);
        rafId = undefined;
      }

      rafId = setTimeout(() => {
        rafId = undefined;

        const scrollLeft = (e.target as HTMLDivElement).scrollLeft;

        const virtualDom = target?.querySelector(
          '.ant-table-tbody-virtual-holder-inner',
        );

        if (virtualDom) {
          const leftValue = parseFloat(
            window.getComputedStyle(virtualDom).marginLeft,
          );

          // 如果误差大于 5px，则触发 resize 事件
          if (Math.abs(scrollLeft + leftValue) > 5) {
            // 触发 resize 事件
            const e = new Event('resize');
            window.dispatchEvent(e);
          }
        }
      }, 1000);
    };

    // 如果虚拟滚动，则监听 table 的 scroll 事件
    if (virtual && tableRef.current?.nativeElement) {
      target = tableRef.current.nativeElement;

      const scrollDom = target.querySelector('.ant-table-header');

      if (scrollDom) {
        scrollDom.addEventListener('scroll', correctPosition);
      }
    }

    return () => {
      // 清理事件监听和 requestAnimationFrame
      if (target) {
        const scrollDom = target.querySelector('.ant-table-header');
        if (scrollDom) {
          scrollDom.removeEventListener('scroll', correctPosition);
        }
      }
      if (rafId) {
        clearTimeout(rafId);
      }
    };
  }, [virtual]);

  return { tableRef };
};
