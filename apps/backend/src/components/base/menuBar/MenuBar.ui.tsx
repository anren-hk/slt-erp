import type { MenuBarUIProps } from './MenuBar.types';
import { MenuItem } from './components/menuItem/MenuItem';
import { menuBarWidth, defaultMenuNameMaxLen } from './constant';
import { useStyles } from './MenuBar.style';

export const MenuBarUI = (props: MenuBarUIProps) => {
  const { styles, cx } = useStyles();

  const {
    menuList,
    activePagePath,
    menuBarClassName,
    menuNameMaxLength = defaultMenuNameMaxLen,
    menuBarNodeInfo,
    menuBarRef,
    onMenuClick,
    onMenuNameChange,
  } = props;

  return (
    <div
      id="slt-menu-bar"
      className={cx(styles.menu_bar, menuBarClassName)}
      style={{ width: menuBarWidth, minWidth: menuBarWidth }}
      ref={menuBarRef}
    >
      {menuList?.length > 0
        ? menuList.map((item) => {
            return (
              <MenuItem
                key={item.menuCode}
                menu={item}
                activePagePath={activePagePath}
                menuBarNodeInfo={menuBarNodeInfo}
                menuNameMaxLength={menuNameMaxLength}
                onMenuClick={onMenuClick}
                onMenuNameChange={onMenuNameChange}
              />
            );
          })
        : null}
    </div>
  );
};
