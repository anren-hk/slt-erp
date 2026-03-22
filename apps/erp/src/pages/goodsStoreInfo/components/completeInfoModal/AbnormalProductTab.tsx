import { Flex, SysTooltip, Typography } from '@slt/base-ui';
import type { DistributionOnlineResultDTO } from '@slt/services';
import { CompleteInfoTable } from './CompleteInfoTable';
import { useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

interface Props {
  data: DistributionOnlineResultDTO['abnormalProductItem'];
}

export const AbnormalProductTab = (props: Props) => {
  const { data } = props;

  const [activeTab, setActiveTab] = useState<
    | 'baseDistributionPriceGreaterThanPricing'
    | 'distributionPriceGreaterThanCost'
  >();

  const handleTabChange = (
    key:
      | 'baseDistributionPriceGreaterThanPricing'
      | 'distributionPriceGreaterThanCost',
  ) => {
    if (activeTab === key) {
      setActiveTab(undefined);
    } else {
      setActiveTab(key);
    }
  };

  const dataSource = useMemo(() => {
    switch (activeTab) {
      case 'baseDistributionPriceGreaterThanPricing':
        return data?.baseDistributionPriceGreaterThanPricing ?? [];
      case 'distributionPriceGreaterThanCost':
        return data?.distributionPriceGreaterThanCost ?? [];
      default:
        return [
          ...(data?.baseDistributionPriceGreaterThanPricing ?? []),
          ...(data?.distributionPriceGreaterThanCost ?? []),
        ];
    }
  }, [data, activeTab]);

  const baseDistributionPriceGreaterThanPricingCount = useMemo(() => {
    const list = new Set(
      data?.baseDistributionPriceGreaterThanPricing?.map((item) => item.id),
    );
    return list.size;
  }, [data]);

  const distributionPriceGreaterThanCostCount = useMemo(() => {
    const list = new Set(
      data?.distributionPriceGreaterThanCost?.map((item) => item.id),
    );
    return list.size;
  }, [data]);

  return (
    <Flex vertical gap={12} className="h-full w-full">
      <Flex flex="none" align="center" gap={24}>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'baseDistributionPriceGreaterThanPricing' &&
              'border-primary text-primary',
          )}
          onClick={() =>
            handleTabChange('baseDistributionPriceGreaterThanPricing')
          }
        >
          <Typography.Text className="text-[unset]">
            基础分销价&gt;定价
          </Typography.Text>
          <Typography.Text className="text-error">
            {baseDistributionPriceGreaterThanPricingCount}
          </Typography.Text>
        </Flex>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'distributionPriceGreaterThanCost' &&
              'border-primary text-primary',
          )}
          onClick={() => handleTabChange('distributionPriceGreaterThanCost')}
        >
          <Flex gap={2}>
            <Typography.Text className="text-[unset]">
              分销价&lt;成本价（可能亏损）
            </Typography.Text>
            <SysTooltip
              title="分销价包含基础分销价和等级分销价"
              className="text-description"
            />
          </Flex>
          <Typography.Text className="text-error">
            {distributionPriceGreaterThanCostCount}
          </Typography.Text>
        </Flex>
        <Flex>
          <Typography.Text className="text-gold-6">
            说明：异常商品可能会造成亏损，建议完善相关信息
          </Typography.Text>
        </Flex>
      </Flex>
      <Flex flex={1} className="h-0">
        <CompleteInfoTable key={activeTab} data={dataSource} />
      </Flex>
    </Flex>
  );
};
