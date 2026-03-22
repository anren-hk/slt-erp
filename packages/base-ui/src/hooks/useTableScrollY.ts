import { useInViewport } from 'ahooks';
import { useCallback, useEffect, useRef, useState } from 'react';

// 定义一个自定义hook，用于计算表格垂直滚动高度
export const useTableScrollY = (extraHeight = 0) => {
  //scrollY并初始化为200
  const [scrollY, setScrollY] = useState(200);
  // const [resizeObj, setResizeObj] = useState({});

  const wrapperRef = useRef(null);

  // 获取table滚动条高度的函数
  const getTableScrollY = useCallback(() => {
    if (wrapperRef.current) {
      // 使用'setScrollY'函数更新'scrollY'状态变量
      setScrollY((preScrollY) => {
        // 计算表头高度
        const headerHeight =
          wrapperRef.current?.querySelector('.ant-table-header')
            ?.clientHeight || 0;
        // 计算新的滚动高度
        const nextScrollY =
          (wrapperRef as any).current.clientHeight - headerHeight - extraHeight;
        // 判断新旧滚动高度差值是否大于5，若大于则返回新滚动高度，否则返回旧滚动高度
        if (Math.abs(preScrollY - nextScrollY) > 5) {
          return nextScrollY;
        }
        return preScrollY;
      });
    }
  }, [extraHeight, wrapperRef]);

  const inViewport = useInViewport(wrapperRef.current);

  useEffect(() => {
    if (inViewport) {
      // 调用获取表格滚动高度的函数
      getTableScrollY();
    }
  }, [getTableScrollY, inViewport]);

  // 监听'wrapperRef'的变化
  // useEffect(() => {
  //   // 从'wrapperRef.current'中解构出临时节点
  //   const tempNode = wrapperRef.current;
  //   // 如果临时节点不存在，则返回
  //   if (!tempNode) {
  //     return;
  //   }

  //   // 创建一个新的ResizeObserver实例，并在回调函数中调用获取表格滚动高度的函数
  //   const resizeObj = new ResizeObserver(() => {
  //     getTableScrollY();
  //   });
  //   // 设置'resizeObj'状态变量为新创建的ResizeObserver实例
  //   setResizeObj(resizeObj);
  //   // 观察'wrapperRef'节点
  //   resizeObj.observe(tempNode);
  //   // 返回清除观察的回调函数
  //   return () => {
  //     resizeObj.unobserve(tempNode);
  //   };
  // }, [getTableScrollY, wrapperRef]);

  // 返回计算后的滚动高度
  return { scrollY, wrapperRef };
};
