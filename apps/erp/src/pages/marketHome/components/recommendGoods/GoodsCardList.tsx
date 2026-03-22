import { MarketGoodsCard } from '@/components/biz';
import { Condition, Empty, Flex, Spin } from '@slt/base-ui';
import { type MarketGoodsSpuCardVO } from '@slt/services';
import { useInViewport } from 'ahooks';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useMarketHomeContext } from '../../contexts';
import { useRecommendGoods } from '../../hooks/useRecommendGoods';
import { marketEmptyImgUrl } from '@slt/utils';

export const GoodsCardList = () => {
  const [pager, setPager] = useState({ page: 1, pageSize: 30 });
  const [goodsList, setGoodsList] = useState<MarketGoodsSpuCardVO[]>([]);
  const [isFetched, setIsFetched] = useState(false);

  const spinRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useRecommendGoods({
    ...pager,
    searchBy: 1, // 首页推荐查询
    sortType: 1, // 为你推荐-查询排序
  });
  const { platformRolloutRef } = useMarketHomeContext();

  const { page = 1, totalPage = 1, total = 0, list = [] } = data ?? {};

  const isLastPage = page === (totalPage || 1);

  const showEmpty = useMemo(
    () => !isLoading && total === 0 && isFetched,
    [total, isFetched, isLoading],
  );

  useEffect(() => {
    if (!isFetched && isLoading) {
      setIsFetched(true);
    }
  }, [isFetched, isLoading]);

  useEffect(() => {
    if (list.length > 0) {
      setGoodsList((goodsList) => goodsList.concat(list));
    }
  }, [list]);

  const [inView] = useInViewport(spinRef);

  useEffect(() => {
    let timer: any = null;
    if (inView && !isLastPage && !isLoading) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (timer) {
          setPager((prev) => ({ ...prev, page: prev.page + 1 }));
        }
      }, 100);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [inView, isLastPage, isLoading]);

  return (
    <Fragment>
      <Flex wrap gap={12}>
        {goodsList?.map((goodsItem) => (
          <MarketGoodsCard
            emptyTagNeedHeight
            platformRolloutRef={platformRolloutRef}
            data={goodsItem}
            key={goodsItem.marketGoodsSpuId}
          />
        ))}
      </Flex>
      <Condition visible={(goodsList.length > 0 && !isLastPage) || isLoading}>
        <Flex
          ref={spinRef}
          className="h-[60px] w-full"
          align="end"
          justify="center"
        >
          <Spin />
        </Flex>
      </Condition>
      <Condition visible={showEmpty}>
        <Flex className="h-[358px] bg-white" align="center" justify="center">
          <Empty image={marketEmptyImgUrl} />
        </Flex>
      </Condition>
    </Fragment>
  );
};
