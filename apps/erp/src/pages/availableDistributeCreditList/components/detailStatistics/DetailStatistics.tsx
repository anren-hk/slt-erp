import { StatisticsItem } from '@/components/biz/StatisticsItem';
import { Flex, IconFont } from '@slt/base-ui';
import type { DetailStatisticsProps } from './DetailStatistics.type';

export const DetailStatistics = (props: DetailStatisticsProps) => {
  const { statisticsInfo, isDistributor } = props;
  return (
    <Flex align="center" className="px-xs">
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yingshou" className="mr-xxs text-lg" />}
        label="入账笔数"
        value={statisticsInfo?.inCount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-daishou" className="mr-xxs text-lg" />}
        label="入账金额"
        value={statisticsInfo?.inAmount}
        tooltip={
          isDistributor
            ? '分销商充值+给分销商的授信+售后退回+期初+调账'
            : '给供应商充值+供应商授信+售后退回+期初+调账'
        }
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-icon_jine" className="mr-xxs text-lg" />}
        label="出账笔数"
        value={statisticsInfo?.outCount}
      />
      <StatisticsItem
        className="mr-lg"
        icon={<IconFont type="icon-yu_e" className="mr-xxs text-lg" />}
        label="出账金额"
        value={statisticsInfo?.outAmount}
        tooltip={
          isDistributor
            ? '分销商推单消耗+给分销商减少额度+期初+调账'
            : '给供应商推单消耗+供应商减少额度+期初+调账'
        }
      />
    </Flex>
  );
};
