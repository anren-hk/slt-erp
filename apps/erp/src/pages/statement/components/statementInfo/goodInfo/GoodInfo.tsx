import { Alert, Flex, Tabs, Typography } from '@slt/base-ui';
import {
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../../../types';
import {
  PRODUCT_PAYABLE_ALERT_TEXT,
  PRODUCT_RECEIVABLE_ALERT_TEXT,
} from '../../../utils/constants';
import { useEffect, useMemo } from 'react';
import { GoodCollect } from './GoodCollect';
import { GoodReturnDetail } from './GoodReturnDetail';
import { BillDetail } from './BillDetail';
import { useStatementDetailContextContext } from '@/pages/statement/utils/PageContext';
import { transformResponseData } from '@/pages/statement/utils';
import { StatisticsItem } from '@/components/biz/StatisticsItem';
import { useActiveTab, useGlobalTabConfig } from '@/store/system';
import { createStyles } from 'antd-style';

type GoodInfoProps = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

const { Title } = Typography;

export const GoodInfo = (props: GoodInfoProps) => {
  const { type, infoType } = props;
  const { billId, goodsHeaderStatisticsData, getGoodsHeaderStatistics } =
    useStatementDetailContextContext();
  const currentTab = useGlobalTabConfig();
  const activeTab = useActiveTab();
  const { styles } = useStyles();

  const headerStatistics = useMemo(() => {
    return transformResponseData(goodsHeaderStatisticsData, type);
  }, [type, goodsHeaderStatisticsData]);

  const tabItems = [
    {
      label: '商品汇总',
      children: (
        <GoodCollect
          type={type}
          infoType={infoType}
          getHeaderStatistics={getGoodsHeaderStatistics}
        />
      ),
      key: 'goodCollect',
    },
    {
      label:
        type === StatementTypeEnum.客户
          ? '商品销售及退货明细'
          : '商品采购及退货明细',
      children: (
        <GoodReturnDetail
          type={type}
          infoType={infoType}
          getHeaderStatistics={getGoodsHeaderStatistics}
        />
      ),
      key: 'goodDetail',
    },
    {
      label: '单据明细',
      children: (
        <BillDetail
          type={type}
          infoType={infoType}
          getHeaderStatistics={getGoodsHeaderStatistics}
        />
      ),
      key: 'billDetail',
    },
  ];

  useEffect(() => {
    if (billId && currentTab?.id === activeTab?.id) {
      getGoodsHeaderStatistics();
    }
  }, [billId, getGoodsHeaderStatistics, currentTab?.id, activeTab?.id]);

  return (
    <Flex className={styles.good_info} vertical>
      <Title level={4}>
        {type === StatementTypeEnum.客户 ? '商品应收' : '商品应付'}
      </Title>
      <Alert
        showIcon
        message={
          type === StatementTypeEnum.客户
            ? PRODUCT_RECEIVABLE_ALERT_TEXT
            : PRODUCT_PAYABLE_ALERT_TEXT
        }
        type="info"
      />
      <Flex className="header_statistics">
        {headerStatistics.map((item, index) => (
          <StatisticsItem
            {...item}
            className="statistics_item pt-xs"
            key={index}
          />
        ))}
      </Flex>
      <Tabs
        className={styles.info_tabs}
        defaultActiveKey="goodCollect"
        destroyInactiveTabPane
        items={tabItems}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  good_info: css`
    width: 100%;
    height: 100%;
    padding: ${token.paddingXS}px ${token.paddingSM}px 0 ${token.paddingSM}px;

    .header_statistics {
      flex-wrap: wrap;
      .statistics_item {
        min-width: 200px;
        margin-right: ${token.marginXL}px;
        &:last-child {
          margin-right: 0;
        }
      }
    }
  `,
  info_tabs: css`
    width: 100%;
    height: 100%;

    .ant-tabs-nav {
      margin-bottom: 0;
    }
  `,
}));
