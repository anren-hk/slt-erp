import { useState } from 'react';
import { Flex, Tabs } from '@slt/base-ui';
import SaleGrossProfitTable from './components/SaleGrossProfitTable';
import { SalesStatisticsDimensionType } from './types';
import { createStyles } from 'antd-style';

const TabsItem = [
  {
    key: 'good',
    label: '按商品',
    children: <SaleGrossProfitTable type={SalesStatisticsDimensionType.商品} />,
  },
  {
    key: 'customer',
    label: '按客户',
    children: <SaleGrossProfitTable type={SalesStatisticsDimensionType.客户} />,
  },
  {
    key: 'shop',
    label: '按店铺',
    children: <SaleGrossProfitTable type={SalesStatisticsDimensionType.店铺} />,
  },
  {
    key: 'bill',
    label: '按单据',
    children: <SaleGrossProfitTable type={SalesStatisticsDimensionType.单据} />,
  },
];

function SaleGrossProfitStatistics() {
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

export default SaleGrossProfitStatistics;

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

          .sale-gross-profit-table1,
          .sale-gross-profit-table2,
          .sale-gross-profit-table3,
          .sale-gross-profit-table4 {
            .${prefixCls}-tooltip {
              max-width: 400px;
            }
          }
        }
      }
    `,
  };
});
