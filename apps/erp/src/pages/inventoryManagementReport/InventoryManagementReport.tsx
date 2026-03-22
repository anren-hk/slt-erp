import { useState } from 'react';
import { Flex, Tabs } from '@slt/base-ui';
import { InventoryReportTable } from './components/InventoryReportTable';
import { DimensionTypeEnum } from './types';
import { createStyles } from 'antd-style';

const TabsItem = [
  {
    key: DimensionTypeEnum.Sku,
    label: '按规格',
    children: <InventoryReportTable type={DimensionTypeEnum.Sku} />,
  },
  {
    key: DimensionTypeEnum.SkuWarehouse,
    label: '按规格+仓库',
    children: <InventoryReportTable type={DimensionTypeEnum.SkuWarehouse} />,
  },
];

function InventoryManagementReport() {
  const [activeTab, setActiveTab] = useState<string>(DimensionTypeEnum.Sku);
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

export default InventoryManagementReport;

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
