import type { MenuItemDTO } from '@slt/services';
import type { MenuBarProps } from '../../MenuBar.types';

export type SubMenuItemProps = {
  /**菜单信息 */
  menu: MenuItemDTO;
  extraClassName?: string;
} & Pick<
  MenuBarProps,
  'activePagePath' | 'menuNameMaxLength' | 'onMenuClick' | 'onMenuNameChange'
>;

export type SubMenuItemUIProps = SubMenuItemProps & {
  /**子级菜单选中 */
  isActive: boolean;
  /**显示输入框 */
  showInput: boolean;
  /**输入框内容 */
  inputVal: string;
  /**显示修改菜单名称输入框*/
  handleShowInput: (e: React.MouseEvent<HTMLSpanElement>) => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
};
