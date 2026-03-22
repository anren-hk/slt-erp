import { useEffect, useState, useRef, useCallback } from 'react';
import { useEventListener } from 'ahooks';
import type { MenuBarProps, MenuBarUIProps } from './MenuBar.types';

export const useMenuBar = (props: MenuBarProps): MenuBarUIProps => {
  const [menuBarNodeInfo, setMenuBarNodeInfo] = useState({});
  const menuBarRef = useRef<HTMLDivElement>(null);

  /**菜单栏相对视口左侧距离、顶部距离以及高度 */
  const getMenuBarNodeInfo = useCallback(() => {
    const menuElement = menuBarRef.current as HTMLDivElement;
    if (menuElement) {
      const { left, top, height } = menuElement.getBoundingClientRect();
      setMenuBarNodeInfo({
        left,
        top,
        height,
      });
    }
  }, []);

  useEventListener('resize', getMenuBarNodeInfo, { target: window });

  useEffect(() => {
    getMenuBarNodeInfo();
  }, [getMenuBarNodeInfo]);

  return {
    ...props,
    menuBarRef,
    menuBarNodeInfo,
  };
};
