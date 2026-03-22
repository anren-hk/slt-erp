import { useState } from 'react';
import { Flex, Tabs } from '@slt/base-ui';
import PurchaseCollectTable from './components/PurchaseCollectTable';
import { PurchaseStatisticsDimensionType } from './types';
import { createStyles } from 'antd-style';
import { PurchaseCollectByWarehouse } from './components/PurchaseCollectByWarehouse';
import PurchaseDetailStatistics from './PurchaseDetailStatistics';

const TabsItem = [
  {
    key: 'good',
    label: '规格维度',
    children: (
      <PurchaseCollectTable type={PurchaseStatisticsDimensionType.规格} />
    ),
  },
  {
    key: 'supplier',
    label: '供应商维度',
    children: (
      <PurchaseCollectTable type={PurchaseStatisticsDimensionType.供应商} />
    ),
  },
  {
    key: 'warehouse',
    label: '仓库维度',
    children: (
      <PurchaseCollectByWarehouse type={PurchaseStatisticsDimensionType.仓库} />
    ),
  },
  {
    key: 'receipt',
    label: '单据维度',
    children: (
      <PurchaseCollectTable type={PurchaseStatisticsDimensionType.单据} />
    ),
  },
  {
    key: 'receiptSku',
    label: '单据+规格维度',
    children: (
      <PurchaseDetailStatistics
        type={PurchaseStatisticsDimensionType['单据+规格维度']}
      />
    ),
  },
];

function SalesGrossProfitStatistics() {
  const [activeTab, setActiveTab] = useState('good');
  const { styles } = useStyles();

  return (
    <Flex className="h-full w-full" vertical>
      <Tabs
        className={styles.statistics_tabs}
        activeKey={activeTab}
        items={TabsItem}
        onChange={(key) => setActiveTab(key)}
      />
    </Flex>
  );
}

export default SalesGrossProfitStatistics;

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    statistics_tabs: css`
      height: 100%;

      .${prefixCls}-tabs-nav {
        margin: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }

      .${prefixCls}-tabs-content {
        height: 100%;
        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    `,
  };
});
