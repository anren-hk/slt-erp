import { useCallback, useMemo, useState } from 'react';
import type { MenuItemProps, MenuItemUIProps } from './MenuItem.types';
import type { MenuItemDTO } from '@slt/services';

export const useMenuItem = (props: MenuItemProps): MenuItemUIProps => {
  const { menu, activePagePath, onMenuClick } = props;
  const [visible, setVisible] = useState(false);

  const handleMenuClick = useCallback(
    (menu: MenuItemDTO) => {
      onMenuClick?.(menu);
      setVisible(false);
    },
    [onMenuClick],
  );

  /**根据子菜单判断是否选中一级菜单 */
  const loopSomeActive = useCallback(
    (menu: MenuItemDTO): boolean => {
      if (menu?.pagePath === activePagePath) {
        return true;
      }
      return (menu?.children || []).some((item) => {
        if (item?.pagePath === activePagePath) {
          return true;
        }
        if (item?.children?.length) {
          return loopSomeActive(item);
        }
        return false;
      });
    },
    [activePagePath],
  );

  const isActive = loopSomeActive(menu);

  const hasSubMenu = useMemo(() => {
    return menu?.children && menu?.children?.length > 0;
  }, [menu?.children]);

  return {
    ...props,
    isActive,
    hasSubMenu,
    visible,
    setVisible,
    handleMenuClick,
  };
};
