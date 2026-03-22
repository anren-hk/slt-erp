import SpecificationDimension from './component/specificationDimension/SpecificationDimension';
import GoodsDimension from './component/goodsDimension/GoodsDimension';
import { Flex, Tabs } from '@slt/base-ui';
import { useState } from 'react';
import { InventoryDimensionType } from './type';
import { createStyles } from 'antd-style';

const tabsItem = [
  {
    key: InventoryDimensionType.规格维度,
    label: '规格维度',
    children: <SpecificationDimension />,
  },
  {
    key: InventoryDimensionType.商品维度,
    label: '商品维度',
    children: <GoodsDimension />,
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
 * 库存查询
 */
const InventoryQuery = () => {
  const [activeTab, setActiveTab] = useState(InventoryDimensionType.规格维度);
  const { styles } = useStyles();

  return (
    <Flex className="h-full w-full" vertical>
      <Tabs
        className={styles.inventory_query_tabs}
        activeKey={activeTab}
        items={tabsItem}
        destroyInactiveTabPane
        onChange={(key) => setActiveTab(key as InventoryDimensionType)}
      />
    </Flex>
  );
};

export default InventoryQuery;
