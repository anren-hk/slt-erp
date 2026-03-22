import { Tabs } from '@slt/base-ui';
import { MarketHomeListingRecords } from './marketHomeListingRecords/MarketHomeListingRecords';
import { ECommercePlatformListingRecords } from './eCommercePlatformListingRecords/ECommercePlatformListingRecords';
import { StoreProductListingRecords } from './storeProductListingRecords/StoreProductListingRecords';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createStyles } from 'antd-style';

const ProductListingMgmt = () => {
  const { styles } = useStyles();

  const [activeTab, setActiveTab] = useState<string>(
    'marketHomeListingRecords',
  );

  const [searchParams] = useSearchParams();
  const activeTabFromUrl = searchParams.get('activeTab');

  useEffect(() => {
    activeTabFromUrl && setActiveTab(activeTabFromUrl);
  }, [activeTabFromUrl]);

  return (
    <div className={styles.container}>
      <Tabs
        activeKey={activeTab}
        onChange={(activeTab) => setActiveTab(activeTab)}
        items={[
          {
            key: 'marketHomeListingRecords',
            label: '选品市场上下架记录',
            children: <MarketHomeListingRecords />,
          },
          {
            key: 'eCommercePlatformListingRecords',
            label: '电商平台铺货记录',
            children: <ECommercePlatformListingRecords />,
          },
          {
            key: 'storeProductListingRecords',
            label: '店铺商品操作日志',
            children: <StoreProductListingRecords />,
          },
        ]}
      />
    </div>
  );
};

export const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    container: css`
      height: 100%;

      .${prefixCls}-tabs {
        .${prefixCls}-tabs-nav {
          margin-bottom: 0;
          background-color: ${token.colorWhite};
        }
      }

      .${prefixCls}-tabs,
        .${prefixCls}-tabs-content,
        .${prefixCls}-tabs-tabpane {
        height: 100%;
      }

      .${prefixCls}-tabs-nav-list {
        padding-left: 20px;
      }
    `,
  };
});

export default ProductListingMgmt;
