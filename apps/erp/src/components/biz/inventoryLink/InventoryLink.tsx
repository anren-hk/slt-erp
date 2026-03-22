/**
 * 跳转页面
 *
 * 分仓库查询：
 * 横向库存下钻（实际库存、可销售库存、可发货库存）
 * 纵向库存下钻（实际库存、可销占用、可发占用）
 *
 * 库存查询（规格纬度）
 * 实际库存、可销占用、可发占用、分仓明细
 */

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { TypographyV2 } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback } from 'react';

type Props = {
  /**展示的值 */
  value?: string | number;
  /**跳转需要携带的参数 */
  searchParams: CommonRecord;
  tabSearchParams?: CommonRecord;
  /**跳转的页面 */
  linkPage: '实际库存' | '可销售库存' | '可发货库存' | '分仓明细';
  /**下钻的权限id */
  authId?: string;
  showText?: string;
};

export const InventoryLink = (props: Props) => {
  const {
    value,
    authId = '-1',
    searchParams,
    tabSearchParams,
    linkPage,
    showText,
  } = props;

  const { openTab } = useOpenTab();

  const openType = useCallback(
    (options: {
      type: string;
      searchParams?: CommonRecord;
      tabSearchParams?: CommonRecord;
    }) => {
      const { type, searchParams, tabSearchParams } = options;

      const routeMap: Record<
        string,
        { route: string; search?: CommonRecord; tabSearch?: CommonRecord }
      > = {
        实际库存: {
          route: routerMap.inventoryWarehouseQueryByActual.route,
          search: searchParams,
          tabSearch: tabSearchParams,
        },
        可销售库存: {
          route: routerMap.inventoryWarehouseQueryByMarketable.route,
          search: searchParams,
          tabSearch: tabSearchParams,
        },
        可发货库存: {
          route: routerMap.inventoryWarehouseQueryByCanBeShipped.route,
          search: searchParams,
          tabSearch: tabSearchParams,
        },
        分仓明细: {
          route: routerMap.inventoryWarehouseQuery.route,
          search: searchParams,
          tabSearch: tabSearchParams,
        },
      };

      const config = routeMap[type];
      if (config) {
        openTab(config.route, {
          search: config.search,
          ...(config.tabSearch ? { tabSearch: config.tabSearch } : {}),
        });
      }
    },
    [openTab],
  );

  if (isNil(value)) {
    return PLACEHOLDER;
  } else {
    return (
      <TypographyV2.Link
        authId={{
          authId,
          authType: 'text',
        }}
        onClick={() => {
          openType({ type: linkPage, searchParams, tabSearchParams });
        }}
        className="flex w-full flex-1 items-center py-xxs"
      >
        {showText || value}
      </TypographyV2.Link>
    );
  }
};
