import { Flex, IconFont } from '@slt/base-ui';
import { memo } from 'react';
import type { SalesStatisticsHeaderData } from '../types';
import { StatisticsItem } from '@/components/biz/StatisticsItem';

type HeaderStatisticsProps = {
  headerData: SalesStatisticsHeaderData;
  /** 合计字段的提示语 */
  tooltips?: Partial<Record<keyof SalesStatisticsHeaderData, string>>;
};

function HeaderStatistics(props: HeaderStatisticsProps) {
  const { headerData, tooltips, ...restProps } = props;
  return (
    <Flex align="center" {...restProps}>
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-icon_jine" className="mr-xxs text-lg" />}
        label="销售数量"
        value={headerData.summarySaleQty}
        tooltip={tooltips?.summarySaleQty}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-daishou" className="mr-xxs text-lg" />}
        label="销售收入"
        value={headerData.saleReceiveAmount}
        tooltip={tooltips?.saleReceiveAmount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yingshou2" className="mr-xxs text-lg" />}
        label="运费收入"
        value={headerData.freightAmount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yu_e" className="mr-xxs text-lg" />}
        label="销售成本"
        value={headerData.summarySaleTotalCost}
        tooltip={tooltips?.summarySaleTotalCost}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yishou" className="mr-xxs text-lg" />}
        label="运费成本"
        value={headerData.freightCostAmount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-jiaoyi" className="mr-xxs text-lg" />}
        label="费用分摊"
        value={headerData.summaryShareTotalAmount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yingshou" className="mr-xxs text-lg" />}
        label="销售毛利"
        value={headerData.netProfitAmount}
        tooltip={
          tooltips?.netProfitAmount ??
          '销售毛利=合计销售收入-合计销售成本-合计费用分摊'
        }
      />
    </Flex>
  );
}

export default memo(HeaderStatistics);
