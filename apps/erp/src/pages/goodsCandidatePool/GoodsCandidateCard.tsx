import { PriceControlTag } from '@/components/biz';
import { CombinationGoodTag } from '@/components/biz/marketGoodsCard/components/CombinationGoodTag';
import { DiscountTag } from '@/components/biz/marketGoodsCard/components/DiscountTag';
import StockTag from '@/components/biz/marketGoodsCard/components/StockTag';
import { IsCoverFare } from '@/components/biz/marketGoodsCard/IsCoverFare';
import { useGetCandidatePoolCount } from '@/components/biz/marketWrapper/hooks/useGetCandidatePoolCount';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Checkbox,
  Flex,
  GoodsImage,
  IconList,
  message,
  Space,
  Tag,
  TagGroup,
  Typography,
  type IconListData,
} from '@slt/base-ui';
import {
  enumTransformMap,
  getValidatedValue,
  type CommonRecord,
} from '@slt/base-utils';
import { ApplyCooperationModal } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  type BasicSupplierMerchantApplyCooperationParams,
  type BasicTagVO,
  type BmsMarketGoodsCandidatePoolListDTO,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import {
  CooperativeStatusEnum,
  cooperativeStatusIconMap,
  DEFAULT_AMOUNT,
  formatShowPrice,
  windowOpen,
} from '@slt/utils';
import { useCallback, useMemo, type ReactElement, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

type Props = {
  record: BmsMarketGoodsCandidatePoolListDTO;
  selectedGoods: Array<MarketGoodsSpuCardVO>;
  onSelect: (items: Array<MarketGoodsSpuCardVO>, checked: boolean) => void;
  reloadCandidatePoolList: () => Promise<
    NetQueryDataType<Array<BmsMarketGoodsCandidatePoolListDTO>>
  >;
  mutateApplyCooperation: (
    data: BasicSupplierMerchantApplyCooperationParams,
  ) => Promise<NetQueryDataType<boolean>>;
  mutateRemoveGoods: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<boolean>>;
};

/**
 * @description 我的待选品库 - 供应商商品卡片
 * @author anye
 * @date 2024-12-03
 */
export const GoodsCandidateCard = (props: Props) => {
  const {
    record,
    selectedGoods,
    onSelect,
    reloadCandidatePoolList,
    mutateApplyCooperation,
    mutateRemoveGoods,
  } = props;
  const {
    supplierTenantId,
    marketGoodsSpuCardList,
    tenantName,
    cooperateStatus,
    distributionMallId,
  } = record;
  const cooperated = cooperateStatus === CooperativeStatusEnum['已合作'];

  const { reload: reloadCandidatePoolCount } = useGetCandidatePoolCount();

  const indeterminate = useMemo((): boolean => {
    if (!marketGoodsSpuCardList?.length) {
      return false;
    }

    const selectedCount = marketGoodsSpuCardList.filter((item) =>
      selectedGoods.some(
        (selected) => selected.marketGoodsSpuId === item.marketGoodsSpuId,
      ),
    ).length;

    return selectedCount > 0 && selectedCount < marketGoodsSpuCardList.length;
  }, [marketGoodsSpuCardList, selectedGoods]);

  const allChecked = useMemo((): boolean => {
    if (!marketGoodsSpuCardList?.length) {
      return false;
    }

    return marketGoodsSpuCardList.every((item) =>
      selectedGoods.some(
        (selected) => selected.marketGoodsSpuId === item.marketGoodsSpuId,
      ),
    );
  }, [marketGoodsSpuCardList, selectedGoods]);

  const onConfirmCooperation = useCallback(
    async (params: CommonRecord) => {
      const { data } = await mutateApplyCooperation({
        supplierTenantId,
        distributorTenantContact: String(params.contact),
        distributorTenantMobile: String(params.mobile),
        distributorTenantApplyInfo: String(params.applyInfo),
      });

      if (data) {
        reloadCandidatePoolList();
      }

      return data ?? false;
    },
    [mutateApplyCooperation, reloadCandidatePoolList, supplierTenantId],
  );

  const renderGoodsTags = useCallback(
    (tagList: Array<BasicTagVO> | undefined): ReactNode => {
      if (!tagList?.length) {
        return null;
      }

      return (
        <TagGroup
          value={tagList.map((r) => ({
            label: r.tagName,
            key: r.id,
          }))}
        />
      );
    },
    [],
  );

  const renderGoodsItem = useCallback(
    (item: MarketGoodsSpuCardVO): ReactElement => {
      const {
        mainFirstImg,
        platformDistributionSpuName,
        tagList,
        bePriceControlled,
        pricingPrice,
        minDistributionPrice = DEFAULT_AMOUNT,
        maxDistributionPrice = DEFAULT_AMOUNT,
        stock,
        platformDataCompleteList,
        platformProhibitList,
        marketGoodsSpuId,
        goodsSpuId,
      } = item;
      const itemChecked = !!selectedGoods.find(
        (r) => r.marketGoodsSpuId === marketGoodsSpuId,
      );
      const completeIconList = platformDataCompleteList?.map(
        (r): IconListData => ({ src: r.logo, key: r.code }),
      );
      const prohibitIconList = platformProhibitList?.map(
        (r): IconListData => ({ src: r.logo, key: r.code }),
      );

      return (
        <Flex
          className="border-t border-solid border-split py-xl"
          vertical={false}
          gap={24}
        >
          <Flex vertical={false} flex={1}>
            <Checkbox
              className="mx-sm"
              checked={itemChecked}
              onChange={(e) => {
                onSelect([item], e.target.checked);
              }}
            />

            <GoodsImage src={mainFirstImg} size={70} />

            <Flex
              className="ml-base"
              vertical
              gap={4}
              flex={1}
              justify="center"
            >
              <Typography.Paragraph
                className="!m-0 cursor-pointer text-base font-strong hover:text-primary"
                ellipsis={{ rows: 2 }}
                title={platformDistributionSpuName}
                onClick={() => {
                  windowOpen({
                    route: routerMap.goodsDetail.route,
                    params: { id: item.marketGoodsSpuId },
                  });
                }}
              >
                <CombinationGoodTag
                  distributionPrice={item.minDistributionPrice}
                  combinationType={item.type}
                  id={item.goodsSpuId}
                />
                {getValidatedValue(platformDistributionSpuName)}
              </Typography.Paragraph>

              <div className="w-full">{renderGoodsTags(tagList)}</div>
            </Flex>
          </Flex>

          <Flex
            vertical={false}
            flex={0.5}
            align="center"
            justify="center"
            gap={4}
          >
            <Typography.Text className="text-base text-error">
              {formatShowPrice({
                price: minDistributionPrice,
                maxPrice: maxDistributionPrice,
                clearZero: true,
              })}
            </Typography.Text>

            {bePriceControlled && cooperated ? (
              <PriceControlTag
                platformDistributionSpuId={goodsSpuId}
                isProvider={false}
                inMall
              />
            ) : null}
          </Flex>

          <Flex vertical={false} flex={0.5} align="center" justify="center">
            <Typography.Text
              className="text-base"
              delete={Boolean(pricingPrice)}
            >
              {formatShowPrice({ price: pricingPrice, clearZero: true })}
            </Typography.Text>
          </Flex>

          <Flex
            vertical={false}
            flex={0.5}
            align="center"
            justify="center"
            gap={4}
          >
            <DiscountTag
              minDistributionPrice={minDistributionPrice}
              pricingPrice={pricingPrice}
            />
          </Flex>

          <Flex
            vertical={false}
            flex={0.5}
            align="center"
            justify="center"
            gap={4}
          >
            <StockTag stock={stock} />
          </Flex>

          <Flex vertical flex={1} justify="center">
            <Flex vertical={false} align="center">
              <Typography.Text className="mr-base text-base text-description">
                资料完善
              </Typography.Text>

              {completeIconList?.length ? (
                <IconList
                  list={completeIconList}
                  iconSize={16}
                  gap={4}
                  borderRadius="100%"
                />
              ) : (
                <Typography.Text className="text-description">
                  暂无
                </Typography.Text>
              )}
            </Flex>

            <Flex vertical={false} align="center">
              <Typography.Text className="mr-base text-base text-description">
                禁售平台
              </Typography.Text>

              {prohibitIconList?.length ? (
                <IconList
                  list={prohibitIconList}
                  iconSize={16}
                  gap={4}
                  borderRadius="100%"
                />
              ) : (
                <Typography.Text className="text-description">
                  暂无
                </Typography.Text>
              )}
            </Flex>
          </Flex>

          <Flex
            className="select-none"
            vertical
            align="center"
            justify="center"
            flex={0.5}
          >
            <IsCoverFare
              className="w-[initial]"
              data={{
                coverFareStatus: item?.coverFareStatus,
                firstFare: item?.firstFare,
                templateId: item?.fareTemplateId,
                platformDataId: item?.platformDistributionSpuId,
              }}
            />
          </Flex>

          <Flex vertical={false} flex={0.5} align="center" gap={8}>
            <Typography.Link
              onClick={async () => {
                const { data } = await mutateRemoveGoods({
                  ids: marketGoodsSpuId,
                });
                if (data) {
                  message.success('移除成功');
                  reloadCandidatePoolList();
                  reloadCandidatePoolCount();
                }
              }}
            >
              移除
            </Typography.Link>
          </Flex>
        </Flex>
      );
    },
    [
      cooperated,
      mutateRemoveGoods,
      onSelect,
      reloadCandidatePoolCount,
      reloadCandidatePoolList,
      renderGoodsTags,
      selectedGoods,
    ],
  );

  return (
    <Flex className="border border-solid border-split bg-white" vertical>
      <Flex
        className={twMerge(
          'pr-base',
          indeterminate || allChecked ? 'bg-primary-bg' : '',
        )}
        vertical={false}
        align="center"
        justify="space-between"
      >
        <Flex className="py-base" vertical={false} align="center">
          <Checkbox
            className="mx-sm"
            checked={allChecked}
            indeterminate={indeterminate}
            onChange={(e) => {
              // 全选/取消全选
              if (marketGoodsSpuCardList?.length) {
                onSelect(marketGoodsSpuCardList, e.target.checked);
              }
            }}
          />

          <Flex vertical={false} align="center">
            {cooperateStatus ? (
              <Tag color={cooperativeStatusIconMap[cooperateStatus].tagColor}>
                {enumTransformMap(CooperativeStatusEnum)[cooperateStatus]}
              </Tag>
            ) : null}

            <Typography.Link
              className="text-base font-strong"
              onClick={() => {
                windowOpen({
                  route: routerMap.supplierDistributionMall.route,
                  params: { id: distributionMallId },
                });
              }}
            >
              {tenantName}
            </Typography.Link>
          </Flex>
        </Flex>

        <Space>
          <Button
            color="primary"
            variant="outlined"
            size="small"
            onClick={() => {
              windowOpen({
                route: routerMap.supplierDistributionMall.route,
                params: { id: distributionMallId },
              });
            }}
          >
            浏览分销商城
          </Button>

          {cooperateStatus === CooperativeStatusEnum['未合作'] ? (
            <ApplyCooperationModal
              trigger={
                <Button type="primary" size="small">
                  申请合作
                </Button>
              }
              customName={getValidatedValue(tenantName)}
              onConfirm={onConfirmCooperation}
              maskArea="body"
            />
          ) : null}

          {cooperateStatus === CooperativeStatusEnum['待授权'] ? (
            <Button variant="outlined" size="small" disabled>
              申请合作中
            </Button>
          ) : null}
        </Space>
      </Flex>

      {marketGoodsSpuCardList?.map((r) => {
        return renderGoodsItem(r);
      })}
    </Flex>
  );
};
