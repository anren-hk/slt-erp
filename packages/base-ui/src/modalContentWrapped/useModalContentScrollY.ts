import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

const modalClassName = {
  modalHeader: 'bair-antd-modal-header',
  modalFooter: 'bair-antd-modal-footer',
  tableHeader: 'bair-antd-table-thead',
  modalBody: 'bair-antd-modal-body',
  tablePage: 'bair-antd-table-pagination',
};

export const defaultModalContentHeight = {
  /** 48 modalBody padding */
  modalBodyPadding: 48,
  /** 最小removeHeight
   * 极限情况：弹窗无header、footer且modalBody无padding
   * 120 = 弹窗距上下间距40 * 2 + 列表表头40
   */
  removeMinHeight: 120,
  /** 弹窗距离屏幕顶部最小距离 */
  modalMinTop: 40,
  /** 弹窗列表最小滚动距离 */
  minScrollHeight: 150,
};

export type ContentDataType = {
  contentClassName?: string;
  extraHeight?: number;
  /** 弹窗modalBody padding 默认48 */
  modalBodyPadding?: number;
  /** 最小removeHeight 默认120 */
  removeMinHeight?: number;
  minScrollHeight?: number;
  /**
   * 需减去的height是否为固定值
   * 1. 值为true，则计算时仅减去bair-antd-table-thead高度
   * 2. 值为false，则计算时会减去bair-antd-modal-body到bair-antd-table-thead底部的距离，处理列表查询展开收起时造成高度变化的情况
   */
  fixedRemoveHeight?: boolean;
};

/**
 * 此hooks主要用于动态计算Modal中content的scrollY,让content内容过多时在页面内部滚动
 * @param wrapperRef  包裹content 的容器ref
 * @param extraHeight 额外的高度
 * @returns { scrollY, toggle, setToggle }
 */
export const useModalContentScrollY = (
  wrapperRef: RefObject<HTMLDivElement>,
  data?: ContentDataType,
) => {
  const {
    extraHeight = 0,
    contentClassName = modalClassName.tableHeader,
    modalBodyPadding = defaultModalContentHeight.modalBodyPadding,
    removeMinHeight = defaultModalContentHeight.removeMinHeight,
    minScrollHeight = defaultModalContentHeight.minScrollHeight,
    fixedRemoveHeight = true,
  } = data || {};
  const [scrollY, setScrollY] = useState<string | number>('');
  /** toggle改变时，重新计算content滚动高度 */
  const [toggle, setToggle] = useState(false);

  useEffect(() => {
    if (wrapperRef.current) {
      setTimeout(() => {
        // 处理列表初始化dataSource为空时获取不到分页节点，导致scrollY计算值有误
        const newScrollY = getContentScroll();
        if (newScrollY === scrollY || !newScrollY) {
          return;
        }

        setScrollY(newScrollY);
      }, 400);
    }
  }, [wrapperRef.current, toggle]);

  const querySelector = (className: string, joinStr = '.') => {
    const modalContent = wrapperRef.current?.parentElement?.parentElement;
    return modalContent?.querySelector(
      `${joinStr}${className}`,
    ) as HTMLElement | null;
  };

  const querySelectorArray = (array: string[], joinStr = '.') => {
    if (!Array.isArray(array)) {
      return [];
    }
    return array.map((item) => querySelector(item, joinStr));
  };

  const getContentScroll = () => {
    let removeHeight =
      extraHeight +
      modalBodyPadding +
      defaultModalContentHeight.modalMinTop * 2;

    const [
      modalHeaderElement,
      contentElement,
      modalFooterElement,
      modalBodyElement,
      tablePageElement,
    ] = querySelectorArray([
      modalClassName.modalHeader,
      contentClassName,
      modalClassName.modalFooter,
      modalClassName.modalBody,
      modalClassName.tablePage,
    ]);
    if (!contentElement) {
      return '';
    }

    /** 计算header高度 */
    if (modalHeaderElement) {
      const { height } = modalHeaderElement.getBoundingClientRect();
      removeHeight += height;
    }
    /** 计算footer高度 */
    if (modalFooterElement) {
      const { height } = modalFooterElement.getBoundingClientRect();
      removeHeight += height;
    }
    /** 计算content高度 */
    if (contentElement) {
      const { bottom, height } = contentElement.getBoundingClientRect();
      if (fixedRemoveHeight) {
        removeHeight += height;
      } else {
        /**
         * removeHeight 列表上方元素高度 = tableHead底部到屏幕顶距离 - modalBody顶部到屏幕顶部距离
         * 弹窗居中显示，弹窗show时获取到的bottom、top值不一定准确，计算结果存在误差
         */
        const { top = 0 } = modalBodyElement?.getBoundingClientRect() || {};
        const height = bottom - top;
        removeHeight += height;
      }
    }

    /** 计算列表分页器高度 */
    if (tablePageElement) {
      const { height } = tablePageElement.getBoundingClientRect();
      const marginTop = Number(
        window
          .getComputedStyle(tablePageElement)
          ?.['marginTop']?.replace('px', '') || 0,
      );
      removeHeight += height + marginTop * 2;
    }

    removeHeight = Math.ceil(removeHeight);
    removeHeight = Math.max(removeMinHeight, removeHeight);
    /** 窗口高度较小，其他额外高度跟窗口高度差不多 */
    const enoughHeight = window.innerHeight - removeHeight > minScrollHeight;
    // 窗口高度-content内容顶部的高度-content内容底部的高度
    const height = enoughHeight
      ? `calc(100vh - ${removeHeight}px)`
      : minScrollHeight;

    return height;
  };

  return { scrollY, toggle, setToggle };
};
