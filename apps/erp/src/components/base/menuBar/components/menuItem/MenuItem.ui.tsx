import { useCallback, useMemo } from 'react';
import { IconFont, Popover } from '@slt/base-ui';
import type { MenuItemUIProps } from './MenuItem.types';
import { menuBarWidth } from '../../constant';
import { SubMenuItem } from '../subMenuItem/SubMenuItem';
import { useStyles } from './MenuItem.style';
import type { ExtraMenuItemDTO } from '@slt/services';
import { useCalcSubMenuWidth } from '@slt/biz-ui';

export const MenuItemUI = (props: MenuItemUIProps) => {
  const { styles, cx } = useStyles();
  const {
    menu,
    isActive,
    hasSubMenu,
    activePagePath,
    menuNameMaxLength,
    menuBarNodeInfo,
    visible,
    isDistributor,
    setVisible,
    handleMenuClick,
    onMenuNameChange,
  } = props;
  const { children: secondChildren = [], extra } = menu || {};
  const { left = 0, top = 0, height = 0 } = menuBarNodeInfo || {};

  const { width } = useCalcSubMenuWidth({
    totalHeight: height,
    menuList: secondChildren,
  });

  const renderMenuIcon = useCallback(
    (extra?: ExtraMenuItemDTO, className?: string) => {
      return extra?.iconCode ? (
        <IconFont type={extra?.iconCode} className={className} />
      ) : null;
    },
    [],
  );

  const subMenuNode = useMemo(() => {
    return (
      <div className={styles.sub_menu_node}>
        {secondChildren?.map((item) => {
          const { extra: secondExtra, children: thirdChildren = [] } = item;
          return (
            <div key={item.key} className={styles.sub_menu_group}>
              <div className={styles.sub_menu_content}>
                <span className={styles.sub_menu_icon}>
                  {renderMenuIcon(
                    secondExtra,
                    'text-[14px] text-text-secondary',
                  )}
                </span>
                <span className={styles.sub_menu_name} title={item.menuName}>
                  {item.menuName}
                </span>
              </div>
              {thirdChildren?.map((item, index) => {
                const extraClassName =
                  index === thirdChildren?.length - 1 ? styles.extra_style : '';
                return (
                  <SubMenuItem
                    key={item.menuCode}
                    menu={item}
                    activePagePath={activePagePath}
                    extraClassName={extraClassName}
                    menuNameMaxLength={menuNameMaxLength}
                    onMenuClick={handleMenuClick}
                    onMenuNameChange={onMenuNameChange}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    );
  }, [
    styles.sub_menu_node,
    styles.sub_menu_group,
    styles.sub_menu_content,
    styles.sub_menu_icon,
    styles.sub_menu_name,
    styles.extra_style,
    secondChildren,
    renderMenuIcon,
    activePagePath,
    menuNameMaxLength,
    handleMenuClick,
    onMenuNameChange,
  ]);

  const menuSelectedBgColor = useMemo(() => {
    if (isActive) {
      return isDistributor ? 'bg-[#4B57FF]' : 'bg-[#0958D9]';
    }
    // 当子菜单显示时（visible为true），也保持高亮状态
    if (visible && hasSubMenu) {
      return isDistributor ? 'bg-[#9097FF]' : 'bg-[#4096FF]';
    }
    return '';
  }, [isActive, isDistributor, visible, hasSubMenu]);

  const menuHoverBgColor = useMemo(
    () => (isDistributor ? 'hover:bg-[#9097FF]' : 'hover:bg-[#4096FF]'),
    [isDistributor],
  );

  const menuNode = useMemo(() => {
    return (
      <div
        className={cx(styles.menu_node, menuSelectedBgColor, menuHoverBgColor)}
        onClick={() => (menu?.key === '1' ? handleMenuClick(menu) : null)}
      >
        <span className={styles.menu_node_icon}>
          {renderMenuIcon(extra, 'text-[22px]')}
        </span>
        <span className={styles.menu_node_name}>{menu.menuName}</span>
      </div>
    );
  }, [
    cx,
    menuSelectedBgColor,
    menuHoverBgColor,
    styles.menu_node,
    styles.menu_node_icon,
    styles.menu_node_name,
    renderMenuIcon,
    extra,
    menu,
    handleMenuClick,
  ]);

  return hasSubMenu ? (
    <Popover
      placement="right"
      overlayClassName={styles.menu_popover}
      overlayStyle={{
        height: height,
        top: top,
        left: left + menuBarWidth,
        width,
      }}
      arrow={false}
      content={subMenuNode}
      open={visible}
      zIndex={9999}
      onOpenChange={setVisible}
    >
      {menuNode}
    </Popover>
  ) : (
    menuNode
  );
};
