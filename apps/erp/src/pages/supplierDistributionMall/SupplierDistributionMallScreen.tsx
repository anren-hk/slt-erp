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
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { useUserInfo } from '@/store/system';
import {
  Flex,
  Pagination,
  ResponsiveGridLayout,
  type SortQueryValue,
  type TablePaginationConfig,
} from '@slt/base-ui';
import { defaultPagination, type CommonRecord } from '@slt/base-utils';
import { useQuery } from '@slt/net-query';
import {
  bmsDistributionMallGet,
  bmsMarketGoodsSpuDistributionMallSearch,
  MarketGoodsSearchBy,
  MarketGoodsSortType,
  PlatformRolloutWayEnum,
  type BmsMarketGoodsSpuDistributionMallSearchParams,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { useTitle } from 'ahooks';
import clsx from 'clsx';
import { isEmpty, isNil, pick } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { useResizeDetector } from 'react-resize-detector';
import { useSearchParams } from 'react-router-dom';
import CollaborationInvitationPopUp from './CollaborationInvitationPopUp';
import { ListHeader } from './ListHeader';
import { useStyles } from './styles';

/**
 * @description 供应商分销商城
 * @author anye
 * @date 2024-12-04
 */
const SupplierDistributionMallScreen = () => {
  const [searchParams] = useSearchParams();
  const promotionContent = searchParams.get('promotionContent');

  // if (promotionContent) {
  //   if (!document.cookie) {
  //     const { search, pathname } = window.location;
  //     const locationSearch = new URLSearchParams(search);
  //     locationSearch.set('redirectUrl', `${pathname}${search}`);
  //     // window.location.replace(`/register?${locationSearch.toString()}`);
  //     setTimeout(() => {
  //       window.location.href = `/register?${locationSearch.toString()}`;
  //     }, 1000);
  //     return;
  //   }
  // }

  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(50);
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [marketQueryParams, setMarketQueryParams] = useState<CommonRecord>({});
  const [sortType, setSortType] = useState<MarketGoodsSortType>(
    MarketGoodsSortType.DistributionMallSort,
  );
  const [selectedGoods, setSelectedGoods] = useState<
    Array<MarketGoodsSpuCardVO>
  >([]);

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  const distributionMallId = searchParams.get('id');
  const source = searchParams.get('source');

  const { styles } = useStyles();
  const { ref: headerContainerRef, height: headerHeight } = useResizeDetector();
  const { marketQueryList, queryFormList } = useMarketQueryConfig();
  const userInfo = useUserInfo();
  const [inviteParams] = useIsExistInviteParams();

  const { data: mallInfo, reload: reloadMallInfo } = useQuery(
    bmsDistributionMallGet({
      id: distributionMallId ? String(distributionMallId) : '',
      source,
      ...inviteParams,
      promotionContent,
    }),
  );

  useTitle(`${mallInfo?.companyName?.concat(' - ') || ''}书链通选品市场`);

  const browseSelfMall =
    String(mallInfo?.tenantId) === String(userInfo?.tenantId);

  const requestParams =
    useMemo((): BmsMarketGoodsSpuDistributionMallSearchParams => {
      return {
        ...queryFormParams,
        ...marketQueryParams,
        sortType,
        searchBy: MarketGoodsSearchBy['分销商城商品查询'],
        page: currentPage,
        pageSize,
        distributionMallId: String(mallInfo?.id || ''),
        browseSelfMall,
        ...inviteParams,
      };
    }, [
      browseSelfMall,
      currentPage,
      marketQueryParams,
      pageSize,
      queryFormParams,
      sortType,
      mallInfo?.id,
      inviteParams,
    ]);

  const {
    data: marketGoods,
    isLoading: marketGoodsLoading,
    reload: reloadMarketGoods,
  } = useQuery(bmsMarketGoodsSpuDistributionMallSearch(requestParams), {
    queryOptions: {
      enabled:
        (!isEmpty(inviteParams) && !isNil(mallInfo)) ||
        (!!distributionMallId && !isNil(mallInfo)),
    },
  });

  const onSelectGoods = useCallback(
    (items: Array<MarketGoodsSpuCardVO>, checked: boolean) => {
      if (checked) {
        // 选中: 添加不存在的商品
        setSelectedGoods((prev) => {
          const newItems = items.filter(
            (item) =>
              !prev.some(
                (selected) =>
                  selected.marketGoodsSpuId === item.marketGoodsSpuId,
              ),
          );
          return [...prev, ...newItems];
        });
      } else {
        // 取消选中: 移除已存在的商品
        const itemIds = items.map((item) => item.marketGoodsSpuId);
        setSelectedGoods((prev) =>
          prev.filter((item) => !itemIds.includes(item.marketGoodsSpuId)),
        );
      }
    },
    [setSelectedGoods],
  );

  const renderListItem = useCallback(
    (record: MarketGoodsSpuCardVO): ReactElement => {
      const checked = selectedGoods.some(
        (item) => item.marketGoodsSpuId === record.marketGoodsSpuId,
      );

      return (
        <MarketGoodsCard
          data={record}
          checkboxProps={{
            checked,
            onChange: (e) => {
              onSelectGoods([record], e.target.checked);
            },
          }}
          platformRolloutRef={platformRolloutRef}
          cooperateStatus={mallInfo?.cooperateStatus}
          reload={() => {
            reloadMallInfo();
            reloadMarketGoods();
          }}
        />
      );
    },
    [
      mallInfo?.cooperateStatus,
      onSelectGoods,
      reloadMallInfo,
      reloadMarketGoods,
      selectedGoods,
    ],
  );

  const onSortChange = useCallback((value: SortQueryValue) => {
    const { field, order } = value;

    switch (field) {
      case 'onlineTime': {
        setSortType(MarketGoodsSortType.LatestRelease);
        break;
      }
      case 'pricing': {
        setSortType(
          order === 'descend'
            ? MarketGoodsSortType.PricingPriceDesc
            : MarketGoodsSortType.PricingPriceAsc,
        );
        break;
      }
      default: {
        setSortType(MarketGoodsSortType.DistributionMallSort);
        break;
      }
    }
  }, []);

  const onChangePagination = useCallback(
    (currentPage: number, pageSize: number) => {
      setCurrentPage(currentPage);
      setPageSize(pageSize);
    },
    [],
  );

  const onMarketQueryChange = useCallback(
    (values: MarketQuerySelectedValue) => {
      const {
        platformDataComplete,
        coverFareStatus,
        hasDetailImg,
        hasCopyrightImg,
        supplierStatus,
        bePriceControlled,
        categoryIdList,
        platformSaleType,
        platformProhibitType,
        selected,
        favorite,
        ...restValues
      } = values;

      setMarketQueryParams({
        ...restValues,
        platformDataComplete: platformDataComplete?.at(0),
        coverFareStatus: coverFareStatus?.at(0),
        hasDetailImg: hasDetailImg?.at(0),
        hasCopyrightImg: hasCopyrightImg?.at(0),
        supplierStatus: supplierStatus?.at(0),
        bePriceControlled: bePriceControlled?.at(0),
        categoryIdList: categoryIdList?.slice(-1),
        platformSaleType: platformSaleType?.at(-1),
        platformProhibitType: platformProhibitType?.at(-1),
        selected: selected?.at(-1),
        favorite: favorite?.at(-1),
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
      <ListHeader
        mallInfo={mallInfo}
        browseSelfMall={browseSelfMall}
        marketQueryList={marketQueryList}
        queryFormList={queryFormList}
        allGoods={marketGoods?.list}
        selectedGoods={selectedGoods}
        platformRolloutRef={platformRolloutRef}
        setSelectedGoods={setSelectedGoods}
        onQuery={onQuery}
        onReset={onReset}
        onMarketQueryChange={onMarketQueryChange}
        onSortChange={onSortChange}
        reloadMallInfo={reloadMallInfo}
        reloadMarketGoods={reloadMarketGoods}
        listTotal={marketGoods?.total}
      />
    );
  }, [
    browseSelfMall,
    mallInfo,
    marketGoods?.list,
    marketGoods?.total,
    marketQueryList,
    onMarketQueryChange,
    onQuery,
    onReset,
    onSortChange,
    queryFormList,
    reloadMallInfo,
    reloadMarketGoods,
    selectedGoods,
  ]);

  const pagination = useMemo((): TablePaginationConfig => {
    return {
      ...defaultPagination,
      current: currentPage,
      pageSize,
      total: marketGoods?.total || 0,
      onChange: onChangePagination,
    };
  }, [currentPage, marketGoods?.total, onChangePagination, pageSize]);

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
          <MarketFooter />;
        </div>
      </Fragment>
    );
  }, [pagination]);

  return (
    <Flex
      className={clsx('h-full w-full overflow-clip', styles.roundedStyles)}
      vertical
    >
      <CollaborationInvitationPopUp reloadMallInfo={reloadMallInfo} />

      <div ref={headerContainerRef}>
        <MarketHeader />
      </div>

      <ResponsiveGridLayout
        className="bg-layout"
        style={{
          paddingLeft: marketPaddingInline,
          height: `calc(100% - ${headerHeight}px)`,
        }}
        containerStyle={{
          width: pageContainerMinWidth,
        }}
        footerContainerStyle={{
          width: '100vw',
          left: `calc(-1 * (${marketPaddingInlineValue}))`,
        }}
        columnsCount={5}
        dataSource={marketGoods?.list}
        renderItem={({ record }) => {
          return renderListItem({ ...record, ...inviteParams });
        }}
        rowKey="key"
        estimateHeight={350}
        overscan={9}
        isLoading={marketGoodsLoading}
        header={listHeader}
        footer={listFooter}
        itemGap={12}
      />

      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum['选品市场分销商城']}
        maskArea="body"
        authCheck
      />
    </Flex>
  );
};

export default SupplierDistributionMallScreen;
