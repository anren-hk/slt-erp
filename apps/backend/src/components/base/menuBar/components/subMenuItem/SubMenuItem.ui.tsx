import {
  EditOutlined,
  Flex,
  Input,
  PlusCircleOutlined,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { useStyles } from './SubMenuItem.style';
import type { SubMenuItemUIProps } from './SubMenuItem.types';
import { getPageInfo } from '@/router/helper';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useUserInfo } from '@/store/system';
import { useMemo } from 'react';

const { Text } = Typography;

export const SubMenuItemUI = (props: SubMenuItemUIProps) => {
  const { styles, cx } = useStyles();
  const {
    menu,
    isActive,
    showInput,
    inputVal,
    menuNameMaxLength,
    extraClassName,
    handleShowInput,
    onInputChange,
    onSave,
    onMenuClick,
  } = props;
  const { tenantType } = useUserInfo() || {};
  const pageInfo = getPageInfo(menu?.pagePath || '');
  const { openTab } = useOpenTab();
  const { hasAuth: hasAddAuth } = useAuthProps({
    authId: pageInfo?.addRouteAuthId,
  });

  const handleToAddRoute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (pageInfo?.addRoute) {
      openTab(pageInfo.addRoute);
    }
  };

  const needShowAddRouteBtn = useMemo(() => {
    if (!tenantType || !pageInfo) {
      return false;
    }

    const hasAddRoute = !!pageInfo.addRoute;
    const hasTenantAuth = !pageInfo.excludeTenantType?.includes(tenantType);
    return hasAddRoute && hasTenantAuth && hasAddAuth;
  }, [pageInfo, tenantType, hasAddAuth]);

  return (
    <div className={cx(styles.menu_item_outer, extraClassName)}>
      {showInput ? (
        <Input
          showCount
          autoFocus
          className={styles.edit_input}
          maxLength={menuNameMaxLength}
          value={inputVal}
          onChange={onInputChange}
          onPressEnter={onSave}
          onBlur={onSave}
        />
      ) : (
        <div
          className={cx(
            styles.menu_item,
            isActive ? styles.menu_item_active : '',
          )}
          onClick={() => {
            onMenuClick?.(menu);
          }}
        >
          <span className={styles.menu_item_name} title={menu.menuName}>
            {menu.menuName}
          </span>
          <Flex className="mr-xs">
            {menu?.canEdit ? (
              <Text
                className={cx(styles.menu_item_edit)}
                title="编辑菜单名称"
                onClick={handleShowInput}
              >
                <EditOutlined />
              </Text>
            ) : null}
            {needShowAddRouteBtn ? (
              <Text
                className={cx(
                  styles.menu_item_edit,
                  'ml-xxs !text-lg !text-primary',
                )}
                title={`新增${menu.menuName}`}
                onClick={handleToAddRoute}
              >
                <PlusCircleOutlined />
              </Text>
            ) : null}
          </Flex>
        </div>
      )}
    </div>
  );
};
