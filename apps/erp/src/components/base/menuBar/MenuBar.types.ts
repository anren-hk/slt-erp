import type { MenuItemDTO } from '@slt/services';
import type React from 'react';

export type MenuBarProps = {
  /**菜单list */
  menuList: MenuItemDTO[];
  /**当前激活菜单的pagePath*/
  activePagePath: string;
  /**自定义样式 */
  menuBarClassName?: string;
  /**菜单名称最大字符，主要用于修改菜单名时限制，默认10*/
  menuNameMaxLength?: number | undefined;
  /**选中菜单 */
  onMenuClick: (menu: MenuItemDTO) => void;
  /**修改菜单名称 */
  onMenuNameChange?: (menuCode: string, menuName: string) => void | undefined;
};

export type MenuBarUIProps = MenuBarProps & {
  menuBarRef: React.RefObject<HTMLDivElement>;
  menuBarNodeInfo: MenuBarNodeInfo;
};

/**左侧菜单栏节点信息 */
export type MenuBarNodeInfo = {
  /**菜单栏相对于视口左边距离 */
  left?: number;
  /**菜单栏相对于视口顶部距离 */
  top?: number;
  /**菜单栏高度 */
  height?: number;
};
