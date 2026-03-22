import { Flex, Tabs } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { PurchasePrice } from './components/purchasePrice/PurchasePrice';

const tabsItem = [
  {
    key: '采购价格',
    label: '采购价格',
    children: <PurchasePrice />,
  },
];

const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    inventory_query_tabs: css`
      height: 100%;

      .${prefixCls}-tabs-nav {
        margin-bottom: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }

      .${prefixCls}-tabs-content, .${prefixCls}-tabs-tabpane {
        height: 100%;
      }
    `,
  };
});

/**
 *价格取值优先级
 */
export const PriorityOfPriceValue = () => {
  const { styles } = useStyles();

  return (
    <Flex className="h-full w-full" vertical>
      <Tabs
        className={styles.inventory_query_tabs}
        activeKey="采购价格"
        items={tabsItem}
        destroyInactiveTabPane
      />
    </Flex>
  );
};

export default PriorityOfPriceValue;
