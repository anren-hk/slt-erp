import { OrderStrategyType } from '@/components/biz';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useOrderStrategyEnumData, useTabSearchParams } from '@/store/system';
import type { TabsProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import { omsBusinessConfigGet } from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const useOrderStrategy = () => {
  const { orderStrategyType = [] } = useOrderStrategyEnumData() || {};
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const params = useTabSearchParams();
  const currentKey = params.get('activeKey');

  const { data: orderSettingData } = useQuery(
    omsBusinessConfigGet({ group: 1 }),
  );

  /**订单设置-开启按库存智能分仓 */
  const inventoryIntelligenceWarehouseEnable = useMemo(
    () => !!orderSettingData?.inventoryIntelligenceWarehouseEnable,
    [orderSettingData?.inventoryIntelligenceWarehouseEnable],
  );

  const tabsItems: TabsProps['items'] = useMemo(() => {
    return orderStrategyType
      .filter((item) => item.key !== OrderStrategyType['分销判断策略'])
      .map((item) => {
        const label =
          inventoryIntelligenceWarehouseEnable &&
            item.key === OrderStrategyType['智能分仓策略']
            ? '智能分仓策略(按库存)'
            : item.value || '';
        return {
          key: String(item.key),
          label,
        };
      });
  }, [inventoryIntelligenceWarehouseEnable, orderStrategyType]);

  // 获取有效的 tab keys
  const validTabKeys = useMemo(
    () => tabsItems.map((item) => item.key),
    [tabsItems],
  );

  // 默认 activeKey
  const defaultActiveKey = OrderStrategyType['预处理策略'] + '';

  // 初始化 activeKey：优先使用 URL 参数（如果存在），否则使用默认值
  // 注意：有效性验证会在 useEffect 中进行，因为 tabsItems 可能还未准备好
  const [activeKey, setActiveKey] = useState(() => {
    return currentKey || defaultActiveKey;
  });

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  // 当 URL 参数变化或 tabsItems 准备好时，更新 activeKey（仅在有效时）
  useEffect(() => {
    // 等待 tabsItems 准备好
    if (validTabKeys.length === 0) {
      return;
    }

    // 如果 URL 中有 activeKey 参数且有效，则使用它
    if (currentKey && validTabKeys.includes(currentKey)) {
      setActiveKey(currentKey);
      return;
    }

    // 如果当前 activeKey 无效，则使用默认值
    if (!validTabKeys.includes(activeKey)) {
      setActiveKey(defaultActiveKey);
    }
  }, [currentKey, validTabKeys, activeKey, defaultActiveKey]);

  const handleTabsChange = useCallback((value: string) => {
    setActiveKey(value);
  }, []);

  return {
    tabsItems,
    activeKey,
    tableRef,
    inventoryIntelligenceWarehouseEnable,
    handleTabsChange,
  };
};
