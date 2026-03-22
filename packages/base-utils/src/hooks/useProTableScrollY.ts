import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

type HeightValueType = 'string' | 'number';

/**
 * 此hooks主要用于动态计算ProTable 的scrollY,让表格内容过多时在页面内部滚动
 * @param wrapperRef  包裹ProTable 的容器ref
 * @param extraHeight 额外的高度(表格底部的内容高度 Number类型,默认为40：分页器高度+外padding 24+8+8)
 * @returns { scrollY, collapsed, setCollapsed }
 */
export const useProTableScrollY = (
  wrapperRef: RefObject<HTMLDivElement>,
  extraHeight?: number,
  extraData?: {
    /** 当前table表头的类名
     * @default 'ant-table-thead'
     */
    headerClassName?: string;
    /** 返回的 scrollY 值类型 */
    valueType?: HeightValueType;
  },
) => {
  const { valueType, headerClassName = 'ant-table-thead' } = extraData || {};

  const [collapsed, setCollapsed] = useState<boolean>(true); //展开收起控制变量
  const [scrollY, setScrollY] = useState<string | number>('');
  /** toggle table空数据时计算空态高度 */
  const [toggle, setToggle] = useState(false);

  useEffect(() => {
    getTableScroll();
  }, [collapsed, extraHeight, wrapperRef.current]);

  useEffect(() => {
    getTableScroll();
  }, [toggle]);

  const recalcScrollY = () => {
    getTableScroll();
  };

  /**
   * 获取第一个表格的可视化高度
   * @param {number} extraHeight 额外的高度(表格底部的内容高度 Number类型,默认为40)
   * @param {reactRef} ref Table所在的组件的ref
   */
  const getTableScroll = () => {
    if (typeof extraHeight == 'undefined') {
      // 40：分页器高度+外padding 24+8+8
      // eslint-disable-next-line @typescript-eslint/no-magic-numbers
      extraHeight = 40;
    }
    let tHeader = null;
    if (wrapperRef?.current) {
      tHeader = wrapperRef.current.getElementsByClassName(headerClassName)[0];
    } else {
      tHeader = document.getElementsByClassName(headerClassName)[0];
    }

    //表格内容距离顶部的距离
    let tHeaderBottom = 0;
    if (tHeader) {
      tHeaderBottom = tHeader.getBoundingClientRect().bottom;
    }

    // 窗体高度-表格内容顶部的高度-表格内容底部的高度
    const heightNumber =
      document.body.clientHeight - tHeaderBottom - extraHeight;
    const heightString = `calc(100vh - ${tHeaderBottom + extraHeight}px)`;
    const calcHeight = valueType === 'string' ? heightString : heightNumber;
    setScrollY(calcHeight);
  };

  return { scrollY, collapsed, setCollapsed, toggle, setToggle, recalcScrollY };
};
