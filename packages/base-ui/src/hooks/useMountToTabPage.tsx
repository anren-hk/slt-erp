import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { forEach } from 'lodash-es';
import { genTabContainerId } from '@slt/utils';

export const useMountToTabPage = (props: {
  open: boolean;
  pageId: string | number | undefined;
  maskArea?: 'tabPage' | 'body';
}) => {
  const { open, maskArea = 'tabPage', pageId } = props;
  const containerId = genTabContainerId(pageId);

  const fixModalContainerStyles = useCallback(() => {
    const container = containerId
      ? document.getElementById(containerId)
      : document.body;

    if (container) {
      const modalMask = container.getElementsByClassName(
        'ant-modal-mask',
      ) as unknown as HTMLDivElement[];
      const modalWrap = container.getElementsByClassName(
        'ant-modal-wrap',
      ) as unknown as HTMLDivElement[];
      const menuBar = document.body.querySelector(
        '#slt-menu-bar',
      ) as unknown as HTMLDivElement;
      const menuBarWidth = menuBar?.style?.width ?? 0;

      if (modalMask) {
        forEach(modalMask, (item) => {
          item.style.top = '80px';
          item.style.right = '0';
          item.style.left = menuBarWidth;
          item.style.height = '100%';
        });
      }

      if (modalWrap) {
        forEach(modalWrap, (item) => {
          item.style.top = '80px';
          item.style.right = '0';
          item.style.left = menuBarWidth;
        });
      }
    }
  }, [containerId]);

  useLayoutEffect(() => {
    if (open && maskArea === 'tabPage') {
      const timer = setTimeout(fixModalContainerStyles, 100);
      return () => clearTimeout(timer);
    }
  }, [open, maskArea, fixModalContainerStyles]);

  useEffect(() => {
    const container = containerId
      ? document.getElementById(containerId)
      : document.body;

    if (container) {
      if (open && maskArea === 'tabPage') {
        container.style.overflow = 'hidden'; // 禁止滚动
        document.body.style.overflow = 'hidden'; // 禁止背景滚动
      } else {
        container.style.overflow = ''; // 恢复滚动
        document.body.style.overflow = ''; // 恢复背景滚动
      }
    }

    return () => {
      if (container) {
        container.style.overflow = ''; // 清理
      }

      document.body.style.overflow = ''; // 清理
    };
  }, [open, maskArea, containerId]);

  const getContainer: HTMLElement | (() => HTMLElement) | false =
    useMemo(() => {
      return containerId
        ? () => document.getElementById(containerId) as HTMLDivElement
        : document.body;
    }, [containerId]);

  return {
    getContainer,
  };
};
