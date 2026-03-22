import { useMarketQueryConfig, type MarketQueryProps } from '@/components/biz';
import { Form, useAppContext, type SortQueryProps } from '@slt/base-ui';
import {
  bmsMarketGoodsSpuSearch,
  MarketGoodsSortType,
  SupplierListType,
  type BmsHomepageMarketGoodsRecommendParams,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { cloneDeep } from 'lodash-es';
import { useCallback, useEffect, useState } from 'react';
import { formatParamsFromMarketQuery, formatParamsFromUrl } from './utils';

export const useMarketGoodsSearch = (
  params: BmsHomepageMarketGoodsRecommendParams,
) => {
  const [goodsList, setGoodsList] = useState<MarketGoodsSpuCardVO[]>([]);
  const [loading, setLoading] = useState(false);
  const [pager, setPager] = useState({
    page: 1,
    pageSize: 50,
    total: 0,
  });

  const [searchParams, setSearchParams] =
    useState<BmsHomepageMarketGoodsRecommendParams>(() => {
      const params = formatParamsFromUrl();
      return {
        sortType: MarketGoodsSortType.MarketSearchDefault,
        ...params,
      };
    });

  const [form] = Form.useForm<Record<string, any>>();

  const [isFetched, setIsFetched] = useState(false);

  const { net } = useAppContext();

  const request = useCallback(
    async (reqParams?: BmsHomepageMarketGoodsRecommendParams) => {
      if (reqParams) {
        if (reqParams.isbn) {
          // 转换一下参数
          reqParams.isbnList = [reqParams.isbn];
          reqParams.isbnListVagueType = 1;
        }
        if (reqParams.platformDistributionSpuNo) {
          // 转换一下参数
          reqParams.platformDistributionSpuNoList = [
            reqParams.platformDistributionSpuNo,
          ];
          reqParams.platformDistributionSpuNoListVagueType = 1;
        }

        delete reqParams.isbn;
        delete reqParams.platformDistributionSpuNo;
      }

      setLoading(true);
      const { data, success } = await net
        .fetch(
          bmsMarketGoodsSpuSearch({
            page: pager.page,
            pageSize: pager.pageSize,
            searchBy: 2,
            sortType: MarketGoodsSortType.MarketSearchDefault,
            ...params,
            ...reqParams,
          }),
        )
        .finally(() => {
          setLoading(false);
        });
      if (success && data) {
        // 更新分页数据
        setPager({
          page: data.page,
          pageSize: data.pageSize,
          total: data.total,
        });
        setGoodsList(data?.list ?? []);
      }

      setIsFetched(true);
      return data;
    },
    [net, pager.page, pager.pageSize, params],
  );

  useEffect(() => {
    void request({ ...searchParams, page: 1 });
    // 不能将request添加到deps中，会重复请求
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const result = useRequest(request, {
    manual: true,
  });

  const { marketQueryList, queryFormList } = useMarketQueryConfig({
    supplierListType: SupplierListType.AllSuppliers,
  });

  const handleMarketQueryChange: MarketQueryProps['onChange'] = (
    marketQueryValues,
  ) => {
    const queryValueArr = Object.entries(marketQueryValues);
    if (queryValueArr.length === 0 || queryValueArr.every((e) => !e[1])) {
      // 全部条件都清空了
      const resetObj = marketQueryList.reduce((acc, cur) => {
        if (cur.name) {
          acc[cur.name] = undefined;
        } else {
          cur.items.map((e) => e.name && (acc[e.name] = undefined));
        }
        return acc;
      }, {});
      setSearchParams((searchParams) => ({
        ...searchParams,
        ...resetObj,
        categoryIdList: undefined,
      }));
    } else {
      const marketQueryValuesMap =
        formatParamsFromMarketQuery(marketQueryValues);

      setSearchParams((searchParams) => ({
        ...searchParams,
        ...marketQueryValuesMap,
      }));
    }
  };

  const handleQuery = (values: Record<string, any>) => {
    const {
      discount,
      priceDifference,
      distributionPrice,
      pricingPrice,
      start, // 解构出来忽略掉
      end, // 解构出来忽略掉
      ...rest
    } = formatParamsFromMarketQuery(cloneDeep(values));
    // 处理区间参数
    setSearchParams((searchParams) => ({
      ...searchParams,
      ...rest,
      startDiscount: discount?.start, // 折扣start
      endDiscount: discount?.end, // 折扣end
      startPriceDifference: priceDifference?.start, // 差价start
      endPriceDifference: priceDifference?.end, // 差价end
      startDistributionPrice: distributionPrice?.start, // 分销价start
      endDistributionPrice: distributionPrice?.end, // 分销价end
      startPricingPrice: pricingPrice?.start, // 定价start
      endPricingPrice: pricingPrice?.end, // 定价end
    }));
  };

  const handleReset = (values: Record<string, any>) => {
    setSearchParams((searchParams) => ({
      ...searchParams,
      ...values,
      // NOTICE: 区间参数需要单独加一下
      startPricingPrice: undefined,
      endPricingPrice: undefined,
      startDiscount: undefined,
      endDiscount: undefined,
      startPriceDifference: undefined,
      endPriceDifference: undefined,
      startDistributionPrice: undefined,
      endDistributionPrice: undefined,
    }));
  };

  const handleSortChange: SortQueryProps['onChange'] = (sort) => {
    // 默认综合排序
    let sortType = MarketGoodsSortType.MarketSearchDefault;
    if (sort.field === 'listTime') {
      // 最新上架
      sortType = MarketGoodsSortType.LatestRelease;
    } else if (sort.field === 'pricingPrice') {
      sortType =
        sort.order === 'descend'
          ? MarketGoodsSortType.PricingPriceDesc
          : MarketGoodsSortType.PricingPriceAsc;
    }

    setSearchParams((searchParams) => ({ ...searchParams, sortType }));
  };

  const handlePageChange = (page: number, pageSize: number) => {
    void result.runAsync({ ...searchParams, page, pageSize });
  };

  return {
    form,
    ...result,
    pager,
    isFetched,
    loading,
    goodsList,
    marketQueryList,
    queryFormList,
    handleMarketQueryChange,
    handleQuery,
    handleReset,
    handleSortChange,
    setGoodsList,
    handlePageChange,
  };
};
