import { useCallback, useContext, useEffect, useState } from 'react';
import { useEventListener } from 'ahooks';
import { ConfigProvider } from 'antd';
import type { TableRef } from 'antd/es/table';

const HORIZONTAL_SCROLL_HEIGHT = 12;

type Props = {
  id: string;
  tableRef: React.RefObject<TableRef>;
  /** 是否需要计算 scrollY */
  needCalc: boolean;
  /** 是否开启虚拟滚动 */
  virtual?: boolean;
  /** 额外的高度 */
  extraHeight?: number;
};

/**
 * 此hooks主要用于动态计算Table的scrollY
 */
export const useTableScrollY = ({
  id,
  tableRef,
  needCalc,
  virtual,
  extraHeight = 0,
}: Props) => {
  const [scrollY, setScrollY] = useState<number>(0); // scrollY 设为 number 类型

  const { getPrefixCls } = useContext(ConfigProvider.ConfigContext);

  /**
   * 获取第一个表格的可视化高度
   */
  const getTableScroll = useCallback(() => {
    const tHeader =
      tableRef.current?.nativeElement.querySelector<HTMLDivElement>(
        `.${getPrefixCls()}-table-header`,
      );

    const summaryDom =
      tableRef.current?.nativeElement.querySelector<HTMLDivElement>(
        `.${getPrefixCls()}-table-summary`,
      );

    const paginationDom =
      tableRef.current?.nativeElement.querySelector<HTMLDivElement>(
        `.${getPrefixCls()}-table-pagination`,
      );

    const horizontalScroll =
      tableRef.current?.nativeElement.querySelector<HTMLDivElement>(
        `.${getPrefixCls()}-table-tbody-virtual-scrollbar-horizontal`,
      );

    if (tHeader && tableRef.current?.nativeElement) {
      const tableHeight = tableRef.current?.nativeElement.offsetHeight;
      const tHeaderHeight = tHeader.offsetHeight;
      let paginationHeight = 0;

      if (paginationDom) {
        const style = getComputedStyle(paginationDom);

        paginationHeight =
          parseFloat(style.height) +
          parseFloat(style.marginTop) +
          parseFloat(style.marginBottom);
      }

      setScrollY(
        tableHeight -
          extraHeight -
          tHeaderHeight -
          paginationHeight -
          (summaryDom?.offsetHeight ?? 0) -
          (horizontalScroll ? HORIZONTAL_SCROLL_HEIGHT : 0),
      );
    }
  }, [extraHeight, getPrefixCls]);

  // 重新计算 scrollY 的函数
  const recalculateScrollY = useCallback(() => {
    getTableScroll();
  }, [getTableScroll]);

  /** 因为页面中可能有多个表格，所以需要监听页面大小变化，重新计算表格的scrollY */
  useEffect(
    () => {
      if (!needCalc) {
        return;
      }

      if (!tableRef.current?.nativeElement) {
        return;
      }

      let isFirst = false;
      let timer: NodeJS.Timeout | null = null;

      // 使用 ResizeObserver 监听页面大小变化，重新计算 scrollY
      const resizeObj = new ResizeObserver((entries) => {
        // inlineSize 对应宽度，blockSize 对应高度
        const entryWidth = entries?.[0]?.borderBoxSize[0]
          ? entries?.[0]?.borderBoxSize[0].inlineSize
          : entries?.[0]?.contentRect.width;
        const entryHeight = entries?.[0]?.borderBoxSize[0]
          ? entries?.[0]?.borderBoxSize[0].blockSize
          : entries?.[0]?.contentRect.height;

        if (entryWidth === 0 && entryHeight === 0) {
          return;
        }

        if (!isFirst) {
          isFirst = true;
          recalculateScrollY();

          return;
        }

        if (timer) {
          clearTimeout(timer);
        }

        timer = setTimeout(() => {
          timer = null;
          recalculateScrollY();
        }, 300);
      });

      resizeObj.observe(tableRef.current?.nativeElement);

      const tHeader =
        tableRef.current?.nativeElement.querySelector<HTMLDivElement>(
          `.${getPrefixCls()}-table-header`,
        );

      if (tHeader) {
        resizeObj.observe(tHeader);
      }

      return () => {
        resizeObj.disconnect();

        if (timer) {
          clearTimeout(timer);
        }
      };
    },
    /**
     * id 为了处理同 BizTable 存在切换的情况
     * virtual 为了处理内部自动切换虚拟滚动的情况
     */
    [id, needCalc, virtual, recalculateScrollY],
  );

  /** 窗口变化时重新计算 */
  useEventListener('resize', recalculateScrollY, { target: window });

  return {
    scrollY,
    recalculateScrollY,
  };
};
