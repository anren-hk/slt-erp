import {
  MarketFooter,
  MarketHeader,
  marketPaddingInline,
  marketPaddingInlineValue,
  MarketSupplierCard,
  type MarketQuerySelectedValue,
} from '@/components/biz';
import { pageContainerMinWidth } from '@/constants/common';
import { img_sale_zone_default_banner } from '@/constants/imgUrl';
import { useUserInfo } from '@/store/system';
import {
  Flex,
  Image,
  message,
  Pagination,
  ResponsiveGridLayout,
  useContrastColor,
  useDesignToken,
  type SortQueryValue,
  type TablePaginationConfig,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicSupplierMerchantApplyCooperation,
  bmsDistributionMallSearch,
  bmsMarketUserFavoriteAdd,
  bmsMarketUserFavoriteCancel,
  DistributionMallSortType,
  MarketUserFavoriteTargetType,
  type BmsContentZoneBossGetByIdVO,
  type BmsDistributionMallSearchParams,
  type BmsDistributionMallSearchVO,
} from '@slt/services';
import { clsx } from 'clsx';
import { isNil, pick } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { queryFormList } from './columns';
import { ConditionalQuery } from './ConditionalQuery';
import { defaultPagination } from './constants';
import { useStyles } from './styles';

type Props = {
  contentZoneId: string;
  contentZoneInfo: BmsContentZoneBossGetByIdVO | undefined;
};

/**
 * @description 选品市场 - 供应商专区
 * @author anye
 * @date 2024-11-25
 */
export const SupplierContentZone = (props: Props) => {
  const { contentZoneId, contentZoneInfo } = props;

  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(defaultPagination.pageSize);
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [marketQueryParams, setMarketQueryParams] = useState<CommonRecord>({});
  const [sortType, setSortType] = useState<DistributionMallSortType>(
    DistributionMallSortType['内容专区'],
  );

  const { styles } = useStyles();
  const { colorBgLayout } = useDesignToken();
  const userInfo = useUserInfo();

  const backgroundColor = useMemo(() => {
    return contentZoneInfo?.backgroundColor || colorBgLayout;
  }, [colorBgLayout, contentZoneInfo?.backgroundColor]);

  const textColor = useContrastColor(backgroundColor);

  const requeryParams = useMemo((): BmsDistributionMallSearchParams => {
    return {
      ...queryFormParams,
      ...marketQueryParams,
      page: currentPage,
      pageSize,
      sortType,
      contentZoneId,
    };
  }, [
    contentZoneId,
    currentPage,
    marketQueryParams,
    pageSize,
    queryFormParams,
    sortType,
  ]);

  const {
    data: supplierList,
    isLoading: supplierListLoading,
    reload: reloadSupplierList,
  } = useQuery(bmsDistributionMallSearch(requeryParams));

  const { mutate: mutateAddFavorite } = useMutation(bmsMarketUserFavoriteAdd);

  const { mutate: mutateCancelFavorite } = useMutation(
    bmsMarketUserFavoriteCancel,
  );

  const { mutate: mutateApplyCooperation } = useMutation(
    basicSupplierMerchantApplyCooperation,
  );

  const onSortChange = useCallback((value: SortQueryValue) => {
    const { field, order } = value;

    switch (field) {
      case 'goodsCount': {
        setSortType(
          order === 'descend'
            ? DistributionMallSortType['上架商品数降序']
            : DistributionMallSortType['上架商品数升序'],
        );
        break;
      }
      case 'distributorsCount': {
        setSortType(
          order === 'descend'
            ? DistributionMallSortType['合作商家数降序']
            : DistributionMallSortType['合作商家数升序'],
        );
        break;
      }
      default: {
        setSortType(DistributionMallSortType['内容专区']);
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
        services,
        cooperateStatus,
        ...restValues
      } = values;

      const servicesObj = services?.reduce((acc: CommonRecord, cur) => {
        acc[cur] = true;
        return acc;
      }, {});

      setMarketQueryParams({
        ...restValues,
        ...servicesObj,
        platformDataComplete: platformDataComplete?.at(0),
        coverFareStatus: coverFareStatus?.at(0),
        hasDetailImg: hasDetailImg?.at(0),
        hasCopyrightImg: hasCopyrightImg?.at(0),
        supplierStatus: supplierStatus?.at(0),
        cooperateStatus: cooperateStatus?.at(0),
      });
    },
    [],
  );

  const onQuery = useCallback((values: CommonRecord) => {
    const { startOnlineTime, endOnlineTime } = values;

    const queryFormNames: Array<string> = queryFormList
      .map((r) => r.formItemProps?.name)
      .filter((name) => !isNil(name));
    const { deliveryCityAddressIdList, ...restValues } = pick(
      values,
      queryFormNames,
    );

    setQueryFormParams({
      ...restValues,
      timeStamp: String(Date.now()),
      startOnlineTime,
      endOnlineTime,
      deliveryAddressId: deliveryCityAddressIdList?.at(-1)?.value,
    });
  }, []);

  const onReset = useCallback(() => {
    setQueryFormParams({});
  }, []);

  const onStarSupplier = useCallback(
    async (record: BmsDistributionMallSearchVO) => {
      if (!record.distributionMallId) {
        message.error('参数错误');
        return;
      }

      const toStar = !record.favorite;

      const { data } = await (toStar
        ? mutateAddFavorite({
            targetType: MarketUserFavoriteTargetType['供应商分销商城'],
            targetId: record.distributionMallId,
          })
        : mutateCancelFavorite({
            targetType: MarketUserFavoriteTargetType['供应商分销商城'],
            targetIdList: [record.distributionMallId],
          }));

      if (data) {
        message.success(
          toStar
            ? '收藏成功，可以在【我的收藏 - 我收藏的供应商】中查看'
            : '取消收藏成功',
        );
        reloadSupplierList();
      }
    },
    [mutateAddFavorite, mutateCancelFavorite, reloadSupplierList],
  );

  const onConfirmCooperation = useCallback(
    async (record: BmsDistributionMallSearchVO, params: CommonRecord) => {
      const { data } = await mutateApplyCooperation({
        supplierTenantId: record.tenantId,
        distributorTenantContact: String(params.contact),
        distributorTenantMobile: String(params.mobile),
        distributorTenantApplyInfo: String(params.applyInfo),
      });

      if (data) {
        reloadSupplierList();
      }

      return data ?? false;
    },
    [mutateApplyCooperation, reloadSupplierList],
  );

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
            contentZoneId={contentZoneId}
            onQuery={onQuery}
            onReset={onReset}
            onMarketQueryChange={onMarketQueryChange}
            onSortChange={onSortChange}
          />
        </Flex>
      </div>
    );
  }, [
    contentZoneId,
    contentZoneInfo?.pcImg,
    onMarketQueryChange,
    onQuery,
    onReset,
    onSortChange,
  ]);

  const pagination = useMemo((): TablePaginationConfig => {
    return {
      ...defaultPagination,
      current: currentPage,
      pageSize,
      total: supplierList?.total || 0,
      onChange: onChangePagination,
    };
  }, [currentPage, supplierList?.total, onChangePagination, pageSize]);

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
          <Pagination
            {...pagination}
            style={{ color: textColor }}
            className="py-xs"
            align="end"
          />
        </div>
        <div className="bg-white">
          <MarketFooter />
        </div>
      </Fragment>
    );
  }, [pagination, textColor]);

  return (
    <Flex
      className={clsx(twMerge('h-full overflow-clip'), styles.roundedStyles)}
      vertical
      align="center"
    >
      <ResponsiveGridLayout
        className="h-full"
        style={{
          backgroundColor,
        }}
        containerStyle={{
          width: pageContainerMinWidth,
          marginLeft: marketPaddingInline,
        }}
        footerContainerStyle={{
          width: '100vw',
          left: `calc(-1 * (${marketPaddingInlineValue}))`,
        }}
        columnsCount={3}
        dataSource={supplierList?.list}
        renderItem={({ record, width }) => {
          const isSelf = record.tenantId === String(userInfo?.tenantId);

          return (
            <MarketSupplierCard
              style={{ width }}
              record={record}
              onStar={onStarSupplier}
              onConfirmCooperation={onConfirmCooperation}
              isSelf={isSelf}
            />
          );
        }}
        rowKey="id"
        estimateHeight={500}
        overscan={9}
        header={listHeader}
        footer={listFooter}
        isLoading={supplierListLoading}
      />
    </Flex>
  );
};
