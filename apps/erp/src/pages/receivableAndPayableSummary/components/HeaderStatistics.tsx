import { StatisticsItem } from '@/components/biz/StatisticsItem';
import { Flex } from '@slt/base-ui';
import { bigNumberCalc } from '@slt/base-utils';
import type { ResponseHeaderStatisticsData } from '@slt/services';
import { DEFAULT_AMOUNT } from '@slt/utils';
import { memo, useMemo } from 'react';
import { getStatisticsItemInfo } from '../utils';

interface HeaderStatisticsProps {
  headerData: ResponseHeaderStatisticsData;
  type: 'client' | 'provider';
}

function HeaderStatistics(props: HeaderStatisticsProps) {
  const { headerData, type, ...restProps } = props;

  const receiveText = type === 'client' ? '收' : '付';

  const balanceReceivable = useMemo(() => {
    const { beforeArrearsAmount, arrearsAmount } = headerData;
    if (!beforeArrearsAmount || !arrearsAmount) {
      return DEFAULT_AMOUNT;
    }

    const value = bigNumberCalc(`${beforeArrearsAmount} + ${arrearsAmount}`);
    return value.charAt(0) === '0' ? DEFAULT_AMOUNT : value;
  }, [headerData]);

  const headerStatistics = useMemo(() => {
    return getStatisticsItemInfo(headerData, receiveText);
  }, [headerData, receiveText]);

  return (
    <Flex align="center" wrap="wrap" {...restProps}>
      {headerStatistics.map((item, index) => (
        <StatisticsItem {...item} className="ml-lg" key={index} />
      ))}
      <StatisticsItem
        className="ml-lg"
        // icon={<IconFont type="icon-yu_e" className="mr-xxs text-lg" />}
        label={`总应${receiveText}`}
        value={balanceReceivable}
        valueClassName="text-error"
        tooltip={`总应${receiveText}=历史欠款+待${receiveText}`}
      />
    </Flex>
  );
}

export default memo(HeaderStatistics);
