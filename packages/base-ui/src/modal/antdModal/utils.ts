import type { ReactNode, CSSProperties } from 'react';
import React, { isValidElement, Children } from 'react';

/** 对dom结构进行遍历，存在 form 则发回 false(即maskClosable为false) 否则返回 true */
// FIXME cuifo 线上不能找到form，本地环境可以。手动设置type去改变，本地也找不到 form 只能找到 NewFormComponent 。
// 在线上打印发现 children 中并没有form
export function containsFormElement(node: ReactNode): boolean {
  if (isValidElement(node)) {
    // 这里可能不能直接找到type为form的，而是我们重写的 NewFormComponent
    if (
      node.type === 'form' ||
      (node.type as Record<string, any>)?.name === 'NewFormComponent'
    ) {
      return false;
    }

    if (Children.count(node.props.children) > 0) {
      return Children.toArray(node.props.children).some((child) => {
        return containsFormElement(child);
      });
    }
  }

  return true;
}

/**
 * 根据弹窗是否有header和footer获取弹窗类名
 * @param hasHeader 弹窗是否有header部分
 * @param hasFooter 弹窗是否有footer部分
 * @return maxHeight
 */
export const getModalHeightClassName = (
  hasHeader: boolean,
  hasFooter: boolean,
  styles: Record<string, CSSProperties>,
) => {
  if (hasHeader && hasFooter) {
    // 已排查，不存在外部使用 max_height_modal 的情况，仅仅是其他样式同名
    return styles.max_height_modal;
  } else if (hasHeader) {
    return styles.no_footer_modal;
  } else if (hasFooter) {
    return styles.no_header_modal;
  } else {
    return styles.only_body_modal;
  }
};
