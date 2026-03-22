import {
  Flex,
  Tabs,
  useAuthCheck,
  useDesignToken,
  type TabsProps,
} from '@slt/base-ui';
import { useCallback, useEffect, useState } from 'react';
import DistributionSetting from './distributionSetting/DistributionSetting';
import SupplySetting from './supplySetting/SupplySetting';
import { useTabSearchParams, useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';
import {
  DISTRIBUTION_SETTING_TAB_TITLE,
  INVENTORY_SETTING_TAB_TITLE,
  PRODUCT_CONFIGURATION,
  PURCHASE_SETTING_TITLE,
  SHIPPING_SETTING_TITLE,
  SUPPLY_SETTING_TAB_TITLE,
} from './constants';
import InventorySetting from './inventorySetting/InventorySetting';
import type { CommonRecord } from '@slt/base-utils';
import PurchaseSetting from './purchaseSetting/PurchaseSetting';
import ShippingSetting from './shippingSetting/ShippingSetting';
import ProductConfiguration from './productConfiguration/ProductConfiguration';
import { OrderSetting } from './orderSetting/OrderSetting';
import { SystemConfigurationContextProvider } from './PageContext';
import { CloudWarehouseSetting } from './cloudWarehouseSetting/CloudWarehouseSetting';
import { FinanceSetting } from './financeSetting/FinanceSetting';

type Tabs = Required<TabsProps>['items'];

/**订单设置 */
const orderSetting = {
  key: 'orderSetting',
  label: '订单设置',
  children: <OrderSetting />,
  authId: '2206',
};

const TabsItem = {
  [UserType.供应商]: [
    {
      key: 'productConfiguration',
      label: PRODUCT_CONFIGURATION,
      children: <ProductConfiguration />,
      authId: '2116',
    },
    orderSetting,
    {
      key: 'distributionSetting',
      label: DISTRIBUTION_SETTING_TAB_TITLE,
      children: <DistributionSetting />,
      authId: '790',
    },
    {
      key: 'supplySetting',
      label: SUPPLY_SETTING_TAB_TITLE,
      children: <SupplySetting />,
      authId: '789',
    },
    {
      key: 'inventorySetting',
      label: INVENTORY_SETTING_TAB_TITLE,
      children: <InventorySetting />,
      authId: '2033',
    },
    {
      key: 'purchaseSetting',
      label: PURCHASE_SETTING_TITLE,
      children: <PurchaseSetting />,
      authId: '2169',
    },
  ],
  [UserType.客户]: [
    {
      key: 'productConfiguration',
      label: PRODUCT_CONFIGURATION,
      children: <ProductConfiguration />,
      authId: '2116',
    },
    orderSetting,
    {
      key: 'distributionSetting',
      label: DISTRIBUTION_SETTING_TAB_TITLE,
      children: <DistributionSetting />,
      authId: '790',
    },
  ],
};

const commonTabsItem = [
  {
    key: 'cloudWarehouseSetting',
    label: '云仓设置',
    children: <CloudWarehouseSetting />,
    authId: '2241',
  },
  {
    key: 'shippingSetting',
    label: SHIPPING_SETTING_TITLE,
    children: <ShippingSetting />,
    authId: '2171',
  },
  {
    key: 'financeSetting',
    label: '财务设置',
    children: <FinanceSetting />,
    authId: '2348',
  },
];

function SystemConfiguration() {
  const userInfo = useUserInfo();
  const [activeTab, setActiveTab] = useState('');
  const [menuItems, setMenuItems] = useState<Tabs>([]);
  const token = useDesignToken();
  const searchParams = useTabSearchParams();
  const activeKey = searchParams.get('activeKey');
  const { checkAuth } = useAuthCheck();

  const onChange = (key: string) => {
    setActiveTab(key);
  };

  const getFilterTabsByAuthId = useCallback(
    (tabs: CommonRecord[]) => {
      return tabs.filter((tab) => checkAuth(String(tab.authId))) as Tabs;
    },
    [checkAuth],
  );

  // 根据用户类型获取所有可用的 tabs
  const getAllAvailableTabs = useCallback(() => {
    if (userInfo?.tenantType) {
      switch (userInfo.tenantType) {
        case UserType.供应商: {
          return getFilterTabsByAuthId([
            ...TabsItem[UserType.供应商],
            ...commonTabsItem,
          ]);
        }
        case UserType.客户: {
          return getFilterTabsByAuthId([
            ...TabsItem[UserType.客户],
            ...commonTabsItem,
          ]);
        }
        case UserType.两者皆是: {
          return getFilterTabsByAuthId([
            ...TabsItem[UserType.客户],
            ...TabsItem[UserType.供应商],
            ...commonTabsItem,
          ]);
        }
        default: {
          return getFilterTabsByAuthId(commonTabsItem);
        }
      }
    } else {
      return getFilterTabsByAuthId(commonTabsItem);
    }
  }, [userInfo?.tenantType, getFilterTabsByAuthId]);

  // 初始化 menuItems 和 activeTab
  useEffect(() => {
    const tabs = getAllAvailableTabs();
    setMenuItems(tabs);

    // 获取有效的 tab keys
    const validTabKeys = tabs.map((tab) => tab.key);
    const defaultKey = tabs[0]?.key || '';

    // 优先使用 URL 参数中的 activeKey（如果存在且有效），否则使用默认值
    if (activeKey && validTabKeys.includes(activeKey)) {
      setActiveTab(activeKey);
    } else {
      setActiveTab(defaultKey);
    }
  }, [userInfo?.tenantType, getAllAvailableTabs, activeKey]);

  // 当 URL 参数变化时，更新 activeTab（仅在有效时）
  useEffect(() => {
    if (menuItems.length === 0) {
      return;
    }

    const validTabKeys = menuItems.map((tab) => tab.key);

    if (activeKey && validTabKeys.includes(activeKey)) {
      setActiveTab(activeKey);
    } else if (!activeKey && !validTabKeys.includes(activeTab)) {
      // 如果当前 activeTab 无效，且没有 URL 参数，则使用默认值
      const defaultKey = menuItems[0]?.key || '';
      setActiveTab(defaultKey);
    }
  }, [activeKey, menuItems, activeTab]);
  return (
    <SystemConfigurationContextProvider
      value={{
        showSaveBtn: !!userInfo?.showPersonalCenter,
      }}
    >
      <Flex
        className="h-full w-full py-sm"
        style={{ backgroundColor: token.colorBgContainer }}
        vertical
      >
        <Tabs
          className="h-full"
          activeKey={activeTab}
          items={menuItems}
          destroyInactiveTabPane
          tabPosition="left"
          onChange={onChange}
        />
      </Flex>
    </SystemConfigurationContextProvider>
  );
}

export default SystemConfiguration;
