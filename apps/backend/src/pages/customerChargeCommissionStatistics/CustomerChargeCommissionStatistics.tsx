import { Flex, Tabs } from '@slt/base-ui';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ChargeCommissionOverview } from './components/chargeCommissionOverview/ChargeCommissionOverview';
import { ChargeCommissionDetails } from './components/chargeCommissionDetails/ChargeCommissionDetails';
import { createStyles } from 'antd-style';
import type { StatisticsTabsItemKey } from './types';
import type {
  ChargeCommissionDetailsRef,
  CheckDetailsParams,
} from './components/chargeCommissionDetails/ChargeCommissionDetails.types';

const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    charge_commission_statistics_tabs: css`
      height: 100%;

      .${prefixCls}-tabs-nav {
        margin: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }

      .${prefixCls}-tabs-content-holder {
        .${prefixCls}-tabs-content, .${prefixCls}-tabs-tabpane-active {
          height: 100%;
        }
      }
    `,
  };
});

/**
 * 客户抽佣统计
 */
const CustomerChargeCommissionStatistics = () => {
  const { styles } = useStyles();
  const [activeKey, setActiveKey] = useState<StatisticsTabsItemKey>('overview');
  const detailsRef = useRef<ChargeCommissionDetailsRef>(null);

  const handleCheckDetails = useCallback((data: CheckDetailsParams) => {
    setActiveKey('details');
    setTimeout(() => {
      detailsRef.current?.checkDetails(data);
    });
  }, []);

  const handleTabsChange = useCallback((key: string) => {
    setActiveKey(key as StatisticsTabsItemKey);
    if (key === 'details') {
      setTimeout(() => {
        detailsRef.current?.onReload();
      });
    }
  }, []);

  const tabsItems = useMemo(
    () => [
      {
        key: 'overview',
        label: '抽佣总览',
        children: (
          <ChargeCommissionOverview onCheckDetails={handleCheckDetails} />
        ),
      },
      {
        key: 'details',
        label: '抽佣明细',
        children: <ChargeCommissionDetails ref={detailsRef} />,
      },
    ],
    [handleCheckDetails],
  );

  return (
    <Flex vertical className="h-full w-full">
      <Tabs
        className={styles.charge_commission_statistics_tabs}
        activeKey={activeKey}
        items={tabsItems}
        onChange={handleTabsChange}
      />
    </Flex>
  );
};

export default CustomerChargeCommissionStatistics;
