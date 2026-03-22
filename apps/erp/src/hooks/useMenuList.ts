import { useEffect, useMemo } from 'react';
import { useQuery } from '@slt/net-query';
import type { MenuItemDTO, ResourceListDTO } from '@slt/services';
import { resourceListAll } from '@slt/services';
import { useAppContext } from '@slt/base-ui';
import { cloneDeep } from 'lodash-es';
import { ArrayFlat, ResourceType } from '@slt/utils';
import { useActions } from '@/store/system';
import { addMenuPages, getPageRouteByAuthId } from '@/router/helper';
import { useAuthCheckMap } from './useAuthCheckMap';

export const handleFormatMenuList = (
  list?: ResourceListDTO[],
): {
  menuList: MenuItemDTO[];
  authIds: string[];
} => {
  if (!list) {
    return {
      menuList: [],
      authIds: [],
    };
  }

  const newMenuList = cloneDeep(list);
  const authIds = [
    '-1',
    ...ArrayFlat(newMenuList, 'children').map((item) => item.key),
  ];

  const loopFormat = (data: ResourceListDTO[]) => {
    const newData = data
      .filter((item) =>
        [ResourceType.Menu, ResourceType.Page].includes(item.extra.type),
      )
      .map((item) => {
        if (item.children?.length) {
          item.children = loopFormat(item.children);
        }

        return {
          ...item,
          menuName: item.title,
          menuCode: item.key,
          pagePath: getPageRouteByAuthId(Number(item.key)),
          iconCode: item.extra?.iconCode,
        };
      });

    return newData;
  };

  return {
    menuList: loopFormat(newMenuList) as unknown as MenuItemDTO[],
    authIds,
  };
};

/**
 * 获取菜单列表
 */
export const useMenuList = () => {
  const { data, isLoading } = useQuery(resourceListAll());
  const { setGlobalMenuList } = useActions();

  const { menuList, authIds } = useMemo(
    () => handleFormatMenuList(data),
    [data],
  );

  const { setDynamicState } = useAppContext();

  const { updateAuthIdsCheckMap } = useAuthCheckMap();

  useEffect(() => {
    if (authIds.length) {
      setDynamicState?.({ authIds });
      updateAuthIdsCheckMap(authIds);
    }
  }, [authIds, updateAuthIdsCheckMap, setDynamicState]);

  useEffect(() => {
    if (menuList.length) {
      // 首页下面不应该有子菜单，如果有需要过滤掉
      // 首页的key=1
      const homeMenu = menuList.find(
        (menu) => menu.key === '1' || menu.title === '首页',
      );
      if (homeMenu?.children?.length) {
        delete homeMenu.children;
      }

      setGlobalMenuList(menuList);

      addMenuPages(ArrayFlat(menuList).map((menu) => menu.pagePath!));
    }
  }, [menuList, setGlobalMenuList]);

  return {
    isLoading,
    authIds,
  };
};
