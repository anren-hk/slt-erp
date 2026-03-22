import { Flex, SysTooltip, Typography } from '@slt/base-ui';
import type { DistributionOnlineResultDTO } from '@slt/services';
import { CompleteInfoTable } from './CompleteInfoTable';
import { useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

interface Props {
  data: DistributionOnlineResultDTO['unsatisfiedCondition'];
}

export const UnsatisfiedConditionTab = (props: Props) => {
  const { data } = props;

  const [activeTab, setActiveTab] = useState<
    | 'basicDistributionPriceIsZero'
    | 'reOnLineList'
    | 'noMainImages'
    | 'disLevelExceedsTwo'
    | 'stoppedSupplying'
    | undefined
  >();

  const dataSource = useMemo(() => {
    switch (activeTab) {
      case 'basicDistributionPriceIsZero':
        return data?.basicDistributionPriceIsZero ?? [];
      case 'reOnLineList':
        return data?.reOnLineList ?? [];
      case 'noMainImages':
        return data?.noMainImages ?? [];
      case 'disLevelExceedsTwo':
        return data?.disLevelExceedsTwo ?? [];
      case 'stoppedSupplying':
        return data?.stoppedSupplying ?? [];
      default:
        return [
          ...(data?.basicDistributionPriceIsZero ?? []),
          ...(data?.noMainImages ?? []),
          ...(data?.disLevelExceedsTwo ?? []),
          ...(data?.stoppedSupplying ?? []),
        ];
    }
  }, [activeTab, data]);

  const handleTabChange = (
    key:
      | 'basicDistributionPriceIsZero'
      | 'reOnLineList'
      | 'noMainImages'
      | 'disLevelExceedsTwo'
      | 'stoppedSupplying',
  ) => {
    if (activeTab === key) {
      setActiveTab(undefined);
    } else {
      setActiveTab(key);
    }
  };

  const basicDistributionPriceIsZeroCount = useMemo(() => {
    const list = new Set(
      data?.basicDistributionPriceIsZero?.map((item) => item.id),
    );
    return list.size;
  }, [data]);

  const reOnLineListCount = useMemo(() => {
    const list = new Set(data?.reOnLineList?.map((item) => item.id));
    return list.size;
  }, [data]);

  const noMainImagesCount = useMemo(() => {
    const list = new Set(data?.noMainImages?.map((item) => item.id));
    return list.size;
  }, [data]);

  const disLevelExceedsTwoCount = useMemo(() => {
    const list = new Set(data?.disLevelExceedsTwo?.map((item) => item.id));
    return list.size;
  }, [data]);

  const stoppedSupplyingCount = useMemo(() => {
    const list = new Set(data?.stoppedSupplying?.map((item) => item.id));
    return list.size;
  }, [data]);

  return (
    <Flex vertical gap={12} className="h-full w-full">
      <Flex flex="none" gap={24}>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'basicDistributionPriceIsZero' &&
              'border-primary text-primary',
          )}
          onClick={() => handleTabChange('basicDistributionPriceIsZero')}
        >
          <Flex gap={2}>
            <Typography.Text className="text-[unset]">
              基础分销价=0
            </Typography.Text>
          </Flex>
          <Typography.Text className="text-error">
            {basicDistributionPriceIsZeroCount}
          </Typography.Text>
        </Flex>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'reOnLineList' && 'border-primary text-primary',
          )}
          onClick={() => handleTabChange('reOnLineList')}
        >
          <Flex gap={2}>
            <Typography.Text className="text-[unset]">
              商品重复上架
            </Typography.Text>
            <SysTooltip
              title="已经上架了相同编码的商品，如果需要上架该商品，请修改编码或者下架选品市场相同编码的商品"
              className="text-description"
            />
          </Flex>
          <Typography.Text className="text-error">
            {reOnLineListCount}
          </Typography.Text>
        </Flex>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'noMainImages' && 'border-primary text-primary',
          )}
          onClick={() => handleTabChange('noMainImages')}
        >
          <Typography.Text className="text-[unset]">无主图</Typography.Text>
          <Typography.Text className="text-error">
            {noMainImagesCount}
          </Typography.Text>
        </Flex>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'stoppedSupplying' && 'border-primary text-primary',
          )}
          onClick={() => handleTabChange('stoppedSupplying')}
        >
          <Typography.Text className="text-[unset]">停止供货</Typography.Text>
          <Typography.Text className="text-error">
            {stoppedSupplyingCount}
          </Typography.Text>
        </Flex>
        <Flex
          gap={4}
          className={twMerge(
            'cursor-pointer rounded-xs border border-solid border-border-secondary p-xxs',
            activeTab === 'disLevelExceedsTwo' && 'border-primary text-primary',
          )}
          onClick={() => handleTabChange('disLevelExceedsTwo')}
        >
          <Typography.Text className="text-[unset]">分销层级≥2</Typography.Text>
          <Typography.Text className="text-error">
            {disLevelExceedsTwoCount}
          </Typography.Text>
        </Flex>
      </Flex>
      <Flex flex={1} className="h-0">
        <CompleteInfoTable key={activeTab} data={dataSource} />
      </Flex>
    </Flex>
  );
};
