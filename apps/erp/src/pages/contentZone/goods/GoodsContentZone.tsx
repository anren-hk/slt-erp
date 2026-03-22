import {
  MarketFooter,
  MarketGoodsCard,
  MarketHeader,
  marketPaddingInline,
  marketPaddingInlineValue,
  PlatformRollout,
  useMarketQueryConfig,
  type MarketQuerySelectedValue,
  type PlatformRolloutRef,
} from '@/components/biz';
import { pageContainerMinWidth } from '@/constants/common';
import { img_sale_zone_default_banner } from '@/constants/imgUrl';
import {
  Condition,
  Flex,
  Image,
  Pagination,
  ResponsiveGridLayout,
  useDesignToken,
  type SortQueryValue,
  type TablePaginationConfig,
} from '@slt/base-ui';
import { defaultPagination, type CommonRecord } from '@slt/base-utils';
import { useQuery } from '@slt/net-query';
import {
  bmsMarketGoodsSpuContentZoneSearch,
  MarketGoodsSearchBy,
  MarketGoodsSortType,
  PlatformRolloutWayEnum,
  SupplierListType,
  type BmsContentZoneBossGetByIdVO,
  type BmsMarketGoodsSpuContentZoneSearchParams,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { clsx } from 'clsx';
import { isNil, pick } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { ConditionalQuery } from './ConditionalQuery';
import { useStyles } from './styles';

type Props = {
  contentZoneId: string;
  contentZoneInfo: BmsContentZoneBossGetByIdVO | undefined;
};

/**
 * @description 选品市场 - 商品专区
 * @author anye
 * @date 2024-11-25
 */
export const GoodsContentZone = (props: Props) => {
  const { contentZoneId, contentZoneInfo } = props;

  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(50);
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [marketQueryParams, setMarketQueryParams] = useState<CommonRecord>({});
  const [sortType, setSortType] = useState<MarketGoodsSortType>(
    MarketGoodsSortType.ContentZoneSort,
  );
  const [goodsList, setGoodsList] = useState<MarketGoodsSpuCardVO[]>([]);

  const { styles } = useStyles();
  const { colorBgLayout } = useDesignToken();
  const { marketQueryList, queryFormList } = useMarketQueryConfig({
    supplierListType: SupplierListType.AllSuppliers,
  });

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  const requeryParams =
    useMemo((): BmsMarketGoodsSpuContentZoneSearchParams => {
      return {
        ...queryFormParams,
        ...marketQueryParams,
        page: currentPage,
        pageSize,
        sortType,
        contentZoneId,
        searchBy: MarketGoodsSearchBy['内容专区查询'],
      };
    }, [
      contentZoneId,
      currentPage,
      marketQueryParams,
      pageSize,
      queryFormParams,
      sortType,
    ]);

  const { data: marketGoods, isLoading: marketGoodsLoading } = useQuery(
    bmsMarketGoodsSpuContentZoneSearch(requeryParams),
  );

  useEffect(() => {
    if (marketGoods?.list) {
      setGoodsList(marketGoods.list); // 将 marketGoods 中的 list 放到本地状态中
    }
  }, [marketGoods]); // marketGoods 改变时更新本地状态

  const onChangePagination = useCallback(
    (currentPage: number, pageSize: number) => {
      setCurrentPage(currentPage);
      setPageSize(pageSize);
    },
    [],
  );

  const onSortChange = useCallback((value: SortQueryValue) => {
    const { field, order } = value;

    switch (field) {
      case 'pricing': {
        setSortType(
          order === 'descend'
            ? MarketGoodsSortType.PricingPriceDesc
            : MarketGoodsSortType.PricingPriceAsc,
        );
        break;
      }
      default: {
        setSortType(MarketGoodsSortType.ContentZoneSort);
        break;
      }
    }
  }, []);

  const onMarketQueryChange = useCallback(
    (values: MarketQuerySelectedValue) => {
      const {
        tagIdList,
        platformDataComplete,
        platformSaleType,
        bePriceControlled,
        selected,
        favorite,
        cooperateStatus,
        coverFareStatus,
        platformSupportEncrypt,
        hasDetailImg,
        platformProhibitType,
        categoryIdList,
        ...restValues
      } = values;

      setMarketQueryParams({
        ...restValues,
        tagIdList: tagIdList?.slice(-1),
        platformDataComplete: platformDataComplete?.at(0),
        platformSaleType: platformSaleType?.at(0),
        bePriceControlled: bePriceControlled?.at(0),
        selected: selected?.at(0),
        favorite: favorite?.at(0),
        cooperateStatus: cooperateStatus?.at(0),
        coverFareStatus: coverFareStatus?.at(0),
        platformSupportEncrypt: platformSupportEncrypt?.at(0),
        hasDetailImg: hasDetailImg?.at(0),
        platformProhibitType: platformProhibitType?.at(0),
        categoryIdList: categoryIdList?.slice(-1),
      });
    },
    [],
  );

  const onQuery = useCallback(
    (values: CommonRecord) => {
      const { startOnlineTime, endOnlineTime } = values;

      const queryFormNames: Array<string> = queryFormList
        .map((r) => r.formItemProps?.name)
        .filter((name) => !isNil(name));
      const {
        pricingPrice,
        discount,
        priceDifference,
        distributionPrice,
        ...restValues
      } = pick(values, queryFormNames);
      if (restValues.isbn) {
        // 转换一下参数
        restValues.isbnList = [restValues.isbn];
        restValues.isbnListVagueType = 1;
      }
      if (restValues.platformDistributionSpuNo) {
        // 转换一下参数
        restValues.platformDistributionSpuNoList = [
          restValues.platformDistributionSpuNo,
        ];
        restValues.platformDistributionSpuNoListVagueType = 1;
      }

      delete restValues.isbn;
      delete restValues.platformDistributionSpuNo;

      setQueryFormParams({
        ...restValues,
        timeStamp: String(Date.now()),
        startOnlineTime,
        endOnlineTime,
        startPricingPrice: pricingPrice?.start,
        endPricingPrice: pricingPrice?.end,
        startDiscount: discount?.start,
        endDiscount: discount?.end,
        startPriceDifference: priceDifference?.start,
        endPriceDifference: priceDifference?.end,
        startDistributionPrice: distributionPrice?.start,
        endDistributionPrice: distributionPrice?.end,
      });
    },
    [queryFormList],
  );

  const onReset = useCallback(() => {
    setQueryFormParams({});
  }, []);

  const listHeader = useMemo((): ReactElement => {
    return (
      <div className="z-10 w-full">
        <MarketHeader />

        <Flex
          vertical
          style={{
            width: pageContainerMinWidth,
            marginLeft: marketPaddingInline,
          }}
        >
          <Image
            src={contentZoneInfo?.pcImg || img_sale_zone_default_banner}
            preview={false}
          />
          <ConditionalQuery
            marketQueryList={marketQueryList}
            queryFormList={queryFormList}
            onQuery={onQuery}
            onReset={onReset}
            onSortChange={onSortChange}
            onMarketQueryChange={onMarketQueryChange}
          />
        </Flex>
      </div>
    );
  }, [
    contentZoneInfo?.pcImg,
    marketQueryList,
    onMarketQueryChange,
    onQuery,
    onReset,
    onSortChange,
    queryFormList,
  ]);

  const pagination = useMemo((): TablePaginationConfig => {
    return {
      ...defaultPagination,
      current: currentPage,
      pageSize,
      total: marketGoods?.total || 0,
      onChange: onChangePagination,
    };
  }, [currentPage, pageSize, marketGoods?.total, onChangePagination]);

  const listFooter = useMemo((): ReactElement => {
    return (
      <Fragment>
        <div
          className="py-sm"
          style={{
            width: pageContainerMinWidth,
            marginLeft: marketPaddingInline,
          }}
        >
          <Pagination {...pagination} className="py-xs" align="end" />
        </div>
        <div className="bg-white">
          <MarketFooter />
        </div>
      </Fragment>
    );
  }, [pagination]);

  return (
    <Flex
      className={clsx(twMerge('h-full overflow-clip'), styles.roundedStyles)}
      vertical
      align="center"
    >
      <ResponsiveGridLayout
        className="h-full"
        style={{
          backgroundColor: contentZoneInfo?.backgroundColor || colorBgLayout,
        }}
        containerStyle={{
          width: pageContainerMinWidth,
          marginLeft: marketPaddingInline,
        }}
        footerContainerStyle={{
          width: '100vw',
          left: `calc(-1 * (${marketPaddingInlineValue}))`,
        }}
        columnsCount={5}
        dataSource={goodsList}
        renderItem={({ record }) => {
          return (
            <MarketGoodsCard
              data={record}
              platformRolloutRef={platformRolloutRef}
            />
          );
        }}
        rowKey="id"
        estimateHeight={400}
        overscan={9}
        header={listHeader}
        footer={listFooter}
        itemGap={12}
        isLoading={marketGoodsLoading}
      />

      <Condition visible={!!goodsList?.length}>
        <PlatformRollout
          ref={platformRolloutRef}
          rolloutWay={PlatformRolloutWayEnum['选品市场商品卡片']}
          authCheck={false}
          maskArea="body"
        />
      </Condition>
    </Flex>
  );
};
