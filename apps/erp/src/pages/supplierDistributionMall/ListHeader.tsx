import {
  BatchAddDistribution,
  MarketAnnouncement,
  MarketSearchForm,
  MarketSupplierInfo,
  useGetCandidatePoolCount,
  type BatchAddDistributionRef,
  type MarketQueryListData,
  type MarketQuerySelectedValue,
  type PlatformRolloutRef,
} from '@/components/biz';
import { pageContainerMinWidth } from '@/constants/common';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Checkbox,
  Flex,
  msgError,
  msgSuccess,
  msgWarn,
  SortQuery,
  Space,
  Typography,
  type SortQueryValue,
} from '@slt/base-ui';
import { getValidatedValue, type CommonRecord } from '@slt/base-utils';
import { ApplyCooperationModal, type QueryFormListItem } from '@slt/biz-ui';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import {
  basicSupplierMerchantApplyCooperation,
  bmsMarketGoodsCandidatePoolAdd,
  bmsMarketGoodsCandidatePoolCheck,
  CandidatePoolAddWay,
  type BmsHomepageMarketGoodsRecommendDTO,
  type DistributionMallVO,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';
import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactElement,
  type RefObject,
  type SetStateAction,
} from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { promotionContentTypeEnum } from '../supplierDistributionMallDetail/constants';
import { browseSelfMallOptAlert } from './constants';

type Props = {
  mallInfo: DistributionMallVO | undefined;
  browseSelfMall: boolean;
  marketQueryList: Array<MarketQueryListData>;
  queryFormList: Array<QueryFormListItem>;
  allGoods: Array<MarketGoodsSpuCardVO> | undefined;
  selectedGoods: Array<MarketGoodsSpuCardVO>;
  platformRolloutRef: RefObject<PlatformRolloutRef>;
  setSelectedGoods: Dispatch<SetStateAction<Array<MarketGoodsSpuCardVO>>>;
  onQuery: (values: CommonRecord) => void;
  onReset: () => void;
  onMarketQueryChange: (values: MarketQuerySelectedValue) => void;
  onSortChange: (value: SortQueryValue) => void;
  reloadMallInfo: () => Promise<NetQueryDataType<DistributionMallVO>>;
  reloadMarketGoods: () => Promise<
    NetQueryDataType<BmsHomepageMarketGoodsRecommendDTO>
  >;
  listTotal?: number;
};

/**
 * @description 供应商分销商城 - 列头
 * @author anye
 * @date 2024-12-26
 */
export const ListHeader = (props: Props) => {
  const {
    mallInfo,
    browseSelfMall,
    marketQueryList,
    queryFormList,
    allGoods,
    selectedGoods,
    platformRolloutRef,
    setSelectedGoods,
    onQuery,
    onReset,
    onMarketQueryChange,
    onSortChange,
    reloadMallInfo,
    reloadMarketGoods,
    listTotal = 0,
  } = props;

  const notCooperated =
    mallInfo?.cooperateStatus === CooperativeStatusEnum['未合作'];

  const [addCandidatePoolLoading, setAddCandidatePoolLoading] = useState(false);

  const batchAddDistributionRef = useRef<BatchAddDistributionRef>(null);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const promotionContent = searchParams.get('promotionContent');
  const { reload: reloadCandidatePoolCount } = useGetCandidatePoolCount();

  const { mutate: mutateApplyCooperation } = useMutation(
    basicSupplierMerchantApplyCooperation,
  );

  const { mutate: mutateAddCandidatePool } = useMutation(
    bmsMarketGoodsCandidatePoolAdd,
  );

  const { mutate: mutateCandidatePoolCheck } = useMutation(
    bmsMarketGoodsCandidatePoolCheck,
  );

  const allChecked = useMemo(() => {
    if (!selectedGoods.length || !allGoods?.length) {
      return false;
    }

    return selectedGoods.length === allGoods.length;
  }, [allGoods?.length, selectedGoods.length]);

  const indeterminate = useMemo(() => {
    if (!allGoods?.length) {
      return false;
    }

    return selectedGoods.length > 0 && selectedGoods.length < allGoods.length;
  }, [allGoods?.length, selectedGoods.length]);

  const onConfirmCooperation = useCallback(
    async (params: CommonRecord) => {
      if (!mallInfo?.tenantId) {
        msgError('参数错误');
        return false;
      }

      const { data } = await mutateApplyCooperation({
        supplierTenantId: mallInfo.tenantId,
        distributorTenantContact: String(params.contact),
        distributorTenantMobile: String(params.mobile),
        distributorTenantApplyInfo: String(params.applyInfo),
      });

      if (data) {
        reloadMallInfo();
        reloadMarketGoods();
      }

      return data ?? false;
    },
    [
      mallInfo?.tenantId,
      mutateApplyCooperation,
      reloadMallInfo,
      reloadMarketGoods,
    ],
  );

  const renderApplyCooperationModal = useCallback(
    (trigger: ReactElement): ReactElement => {
      return (
        <ApplyCooperationModal
          trigger={trigger}
          customName={getValidatedValue(mallInfo?.companyName)}
          onConfirm={onConfirmCooperation}
          maskArea="body"
        />
      );
    },
    [mallInfo?.companyName, onConfirmCooperation],
  );

  const onSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        if (allGoods?.length) {
          setSelectedGoods(allGoods);
        }
      } else {
        setSelectedGoods([]);
      }
    },
    [allGoods, setSelectedGoods],
  );

  const onClickBatchMerchandise = useCallback(() => {
    if (browseSelfMall) {
      msgWarn(browseSelfMallOptAlert);
      return;
    }

    if (!selectedGoods.length) {
      msgWarn('请勾选商品');
      return;
    }

    const targetIds = selectedGoods.map((r) => r.platformDistributionSpuId);
    platformRolloutRef.current?.begin({ targetIds });
  }, [browseSelfMall, platformRolloutRef, selectedGoods]);

  const onClickAddCandidatePool = useCallback(async () => {
    if (browseSelfMall) {
      msgWarn(browseSelfMallOptAlert);
      return;
    }

    if (!selectedGoods.length) {
      msgWarn('请勾选商品');
      return;
    }

    setAddCandidatePoolLoading(true);
    const ids = selectedGoods.map((r) => r.marketGoodsSpuId).join(',');
    const { data } = await mutateAddCandidatePool({ ids });
    setAddCandidatePoolLoading(false);

    if (data) {
      msgSuccess('加入成功，可以在【待选品库】中查看');
      reloadCandidatePoolCount();
      reloadMarketGoods();
    }
  }, [
    browseSelfMall,
    mutateAddCandidatePool,
    reloadCandidatePoolCount,
    reloadMarketGoods,
    selectedGoods,
  ]);

  // const onClickBatchDownloadMaterial = useCallback(() => {
  //   if (browseSelfMall) {
  //     msgWarn(browseSelfMallOptAlert);
  //     return;
  //   }

  //   if (!selectedGoods.length) {
  //     msgWarn('请勾选商品');
  //     return;
  //   }
  // }, [browseSelfMall, selectedGoods.length]);

  return (
    <Flex
      className="z-10 mb-sm w-full pt-sm"
      vertical
      style={{
        width: pageContainerMinWidth,
      }}
      gap={12}
    >
      <MarketSupplierInfo
        className="rounded-lg bg-white px-sm pt-sm"
        data={mallInfo}
        canViewMall={false}
        onConfirmCooperation={(success) => {
          if (success) {
            reloadMarketGoods();
          }
        }}
      />

      <MarketAnnouncement
        className="rounded-lg"
        mallInfo={mallInfo}
        editable={false}
      />

      <MarketSearchForm
        className="rounded-lg"
        marketQueryProps={{
          list: marketQueryList.map((r) => {
            switch (r.type) {
              case 'popover': {
                const hiddenItemNames = [
                  'cooperateStatus',
                  'platformSupportEncrypt',
                ];
                const newItems = r.items.filter(
                  (item) => !hiddenItemNames.includes(item.name),
                );
                return { ...r, items: newItems };
              }
              default: {
                return r;
              }
            }
          }),
          presets: ['商品类目'],
          onChange: onMarketQueryChange,
        }}
        queryFormProps={{ list: queryFormList }}
        onQuery={onQuery}
        onReset={onReset}
      />

      {promotionContent &&
      Number(promotionContent) === promotionContentTypeEnum.推广商品 ? (
        <div className="rounded-lg bg-white p-base text-center">
          <Typography.Text> 供应商向你分享了{listTotal}个商品</Typography.Text>
          <Typography.Link
            onClick={() => {
              // windowOpen({
              //   route: routerMap.supplierDistributionMall.route,
              //   params: { id: mallInfo?.id },
              // });
              navigate(
                `${routerMap.supplierDistributionMall.route}?id=${mallInfo?.id}`,
                { replace: false },
              );
            }}
          >
            查看全部商品
          </Typography.Link>
        </div>
      ) : (
        <Fragment />
      )}

      <div className="rounded-lg bg-white p-base">
        <SortQuery
          options={[
            { type: 'once', text: '最新上架', field: 'onlineTime' },
            {
              type: 'switch',
              text: '定价',
              field: 'pricing',
            },
          ]}
          onChange={onSortChange}
        />
      </div>

      <Space className="rounded-lg bg-white p-sm">
        <Checkbox
          checked={allChecked}
          indeterminate={indeterminate}
          onChange={(e) => {
            const checked = e.target.checked;
            onSelectAll(checked);
          }}
        >
          单页全选
        </Checkbox>

        <Typography.Text>
          已选
          <Typography.Text className="text-primary">
            &nbsp;{selectedGoods.length}&nbsp;
          </Typography.Text>
          条
        </Typography.Text>

        {notCooperated ? (
          renderApplyCooperationModal(<Button type="primary">批量铺货</Button>)
        ) : (
          <Button type="primary" onClick={onClickBatchMerchandise}>
            批量铺货
          </Button>
        )}

        {notCooperated ? (
          renderApplyCooperationModal(
            <Button type="primary">批量加分销</Button>,
          )
        ) : (
          <BatchAddDistribution
            ref={batchAddDistributionRef}
            addWay={CandidatePoolAddWay['分销商城']}
            reload={() => {
              reloadMarketGoods();
              reloadCandidatePoolCount();
              setSelectedGoods([]);
            }}
          >
            <Button
              type="primary"
              onClick={() => {
                if (browseSelfMall) {
                  msgWarn(browseSelfMallOptAlert);
                  return;
                }

                if (!selectedGoods.length) {
                  msgWarn('请勾选商品');
                  return;
                }

                const marketGoodsSpuIds = selectedGoods.map(
                  (r) => r.marketGoodsSpuId,
                );
                batchAddDistributionRef.current?.begin(marketGoodsSpuIds);
              }}
            >
              批量加分销
            </Button>
          </BatchAddDistribution>
        )}

        <Button
          type="default"
          loading={addCandidatePoolLoading}
          onClick={onClickAddCandidatePool}
        >
          批量加待选品
        </Button>
        {/* {notCooperated ? (
          renderApplyCooperationModal(
            <Button type="default">批量下载素材包</Button>,
          )
        ) : (
          <Button type="default" onClick={onClickBatchDownloadMaterial}>
            批量下载素材包
          </Button>
        )} */}
      </Space>
    </Flex>
  );
};
