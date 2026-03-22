import { Flex, IconFont, Typography } from '@slt/base-ui';
import { memo } from 'react';
import type { PurchaseStatisticsHeaderData } from '../types';
import { StatisticsItem } from '@/components/biz/StatisticsItem';

const { Text } = Typography;

interface HeaderStatisticsProps {
  headerData: PurchaseStatisticsHeaderData;
}

function HeaderStatistics(props: HeaderStatisticsProps) {
  const { headerData, ...restProps } = props;
  return (
    <Flex align="center" {...restProps}>
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-icon_shangpin" className="mr-xxs text-lg" />}
        label="商品采购总数"
        value={headerData.totalPurchaseCount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-icon_jine" className="mr-xxs text-lg" />}
        label="采购总金额"
        value={headerData.totalAmount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-icon_caigou" className="mr-xxs text-lg" />}
        label="采购单总数"
        value={headerData.billCount}
      />
    </Flex>
  );
}

export default memo(HeaderStatistics);
