import type { MenuBarUIProps } from './MenuBar.types';
import { MenuItem } from './components/menuItem/MenuItem';
import { menuBarWidth, defaultMenuNameMaxLen } from './constant';
import { useStyles } from './MenuBar.style';
import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';

export const MenuBarUI = (props: MenuBarUIProps) => {
  const { styles, cx } = useStyles();
  const { tenantType } = useUserInfo() || {};
  const isDistributor = tenantType === UserType['客户'];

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
      style={{
        width: menuBarWidth,
        minWidth: menuBarWidth,
        background: isDistributor ? 'rgb(104, 114, 255)' : 'rgb(22, 119, 255)',
      }}
      ref={menuBarRef}
    >
      {menuList?.length > 0
        ? menuList.map((item) => {
            return (
              <MenuItem
                key={item.menuCode}
                menu={item}
                isDistributor={isDistributor}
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
