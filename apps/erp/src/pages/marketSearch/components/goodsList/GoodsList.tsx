import { MarketGoodsCard, type PlatformRolloutRef } from '@/components/biz';
import { Condition, Empty, Flex, Spin } from '@slt/base-ui';
import { type MarketGoodsSpuCardVO } from '@slt/services';
import { marketEmptyImgUrl } from '@slt/utils';
import type { RefObject } from 'react';

type Props = {
  loading?: boolean;
  total: number;
  goodsList?: MarketGoodsSpuCardVO[];
  isFetched: boolean;
  /** 铺货弹窗ref */
  platformRolloutRef: RefObject<PlatformRolloutRef>;
};

export const GoodsList = (props: Props) => {
  const {
    loading,
    total,
    goodsList = [],
    isFetched,
    platformRolloutRef,
  } = props;

  return (
    <Spin wrapperClassName="min-h-[358px] w-full" spinning={loading}>
      <Condition visible={total > 0}>
        <Flex wrap gap={12}>
          {goodsList?.map((goodsItem, _) => (
            <MarketGoodsCard
              emptyTagNeedHeight
              data={goodsItem}
              key={goodsItem.marketGoodsSpuId}
              platformRolloutRef={platformRolloutRef}
            />
          ))}
        </Flex>
      </Condition>
      <Condition visible={!!(total === 0 && isFetched)}>
        <Flex className="h-[358px] bg-white" align="center" justify="center">
          <Empty image={marketEmptyImgUrl} />
        </Flex>
      </Condition>
    </Spin>
  );
};
