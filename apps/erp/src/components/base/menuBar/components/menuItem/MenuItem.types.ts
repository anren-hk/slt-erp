import type { MenuItemDTO } from '@slt/services';
import type { MenuBarNodeInfo, MenuBarProps } from '../../MenuBar.types';

export type MenuItemProps = {
  menu: MenuItemDTO;
  menuBarNodeInfo?: MenuBarNodeInfo;
  isDistributor?: boolean;
} & Omit<MenuBarProps, 'menuList'>;

export type MenuItemUIProps = MenuItemProps & {
  /**一级菜单选中 */
  isActive?: boolean;
  /**存在子菜单 */
  hasSubMenu?: boolean;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  handleMenuClick: (menu: MenuItemDTO) => void;
};
