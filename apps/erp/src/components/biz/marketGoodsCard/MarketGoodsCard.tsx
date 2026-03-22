import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Checkbox,
  Condition,
  Flex,
  GoodsImage,
  Modal,
  msgSuccess,
  msgWarn,
  StarFilled,
  StarOutlined,
  TagGroup,
  Tooltip,
  Typography,
  type CheckboxProps,
} from '@slt/base-ui';
import { getValidatedValue, symbols } from '@slt/base-utils';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicPlatformRolloutAuthCheck,
  basicSupplierMerchantApplyCooperation,
  bmsMarketGoodsCandidatePoolCardAddDistribution,
  CandidatePoolAddWay,
  CandidateStatus,
  FavoriteStatus,
  MarketUserFavoriteTargetType,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { clearSuffixZero, CooperativeStatusEnum } from '@slt/utils';
import { useHover } from 'ahooks';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { AddDistribution } from '../addDistribution/AddDistribution';
import { useMarketGoodsActions } from '../addDistribution/useMarketGoodsActions';
import { useGetCandidatePoolCount } from '../marketWrapper/hooks/useGetCandidatePoolCount';
import type { PlatformRolloutRef } from '../platformRollout/types';
import { ProductPrice } from '../productPrice/ProductPrice';
import { useStyles } from './MarketGoodsCard.styles';
import { MoreInfo } from './components/MoreInfo';
import { PriceControlTag } from './PriceControlTag';
import { CombinationGoodTag } from './components/CombinationGoodTag';
import { DiscountTag } from './components/DiscountTag';
import StockTag from './components/StockTag';

const { Text } = Typography;

type GoodCardProps = {
  /**
   * checkbox 相关属性
   * 传入props才显示checkbox
   */
  checkboxProps?: CheckboxProps;
  /** 商品数据 */
  data: MarketGoodsSpuCardVO;
  /** concise: 卡片不展开; fit: 图片宽高自适应 */
  mode?: 'default' | 'concise' | 'fit';
  /**  */
  goodsLists?: MarketGoodsSpuCardVO[];
  /** 铺货弹窗ref */
  platformRolloutRef?: RefObject<PlatformRolloutRef>;
  /** 合作状态 */
  cooperateStatus?: CooperativeStatusEnum;
  /** 商品无标签时Tag行是否依然占据高度
   * @default false
   */
  emptyTagNeedHeight?: boolean;
  /**  */
  onCardCheckBoxClick?: (data: MarketGoodsSpuCardVO) => void;
  /**监听商品数据源的改变，收藏==选品等 */
  onChangeGoodsList?: (data: MarketGoodsSpuCardVO[]) => void;
  /**当前点击收藏的状态 */
  onStarStatus?: (star: boolean) => void;
};

/** 选品市场 - 商品卡片 */
export const MarketGoodsCard = (props: GoodCardProps) => {
  const {
    mode = 'default',
    checkboxProps,
    data,
    platformRolloutRef,
    cooperateStatus,
    emptyTagNeedHeight = false,
    onCardCheckBoxClick,
    onStarStatus,
  } = props;

  const [goodsData, setGoodsData] = useState<MarketGoodsSpuCardVO>(
    {} as MarketGoodsSpuCardVO,
  );
  const [inviteParams] = useIsExistInviteParams();

  const {
    platformDistributionSpuId,
    goodsSpuId,
    bePriceControlled,
    tenantId: targetTenantId,
  } = data;
  const {
    pricingPrice,
    platformDistributionSpuName = '',
    minDistributionPrice,
    maxDistributionPrice,
    tagList = [],
    favorite,
  } = goodsData ?? {};

  useEffect(() => {
    setGoodsData(data);
  }, [data]);

  const { starGoods, unStarGoods, addCandidatePool, removeCandidatePool } =
    useMarketGoodsActions();
  const { reload: refreshCandidatePoolCount } = useGetCandidatePoolCount();
  const userInfo = useUserInfo();

  const { mutate: mutateApplyCooperation } = useMutation(
    basicSupplierMerchantApplyCooperation,
  );

  const { mutate: mutateRolloutAuthCheck } = useMutation(
    basicPlatformRolloutAuthCheck,
  );

  const isConcise = mode === 'concise';

  const mainRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const { styles, cx } = useStyles({ isConcise });

  const isMainHover = useHover(mainRef);
  const isMoreHover = useHover(moreRef);

  const isHover = isMainHover || isMoreHover;

  const widthAndHeight = useMemo((): CSSProperties['width'] => {
    switch (mode) {
      case 'default': {
        return 246;
      }
      case 'concise': {
        return 200;
      }
      case 'fit': {
        return '100%';
      }
    }
  }, [mode]);

  const handleGoodsCardClick = () => {
    if (data?.inviteTenantId && data?.channelDetailId) {
      window.open(
        `/goodsDetail?id=${data.marketGoodsSpuId}&inviteTenantId=${data.inviteTenantId}${data.inviteUserId ? `&inviteUserId=${data.inviteUserId}` : ''}&channelDetailId=${data.channelDetailId}`,
      );
    } else {
      window.open(`/goodsDetail?id=${data.marketGoodsSpuId}`);
    }
  };

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  // 点击事件处理函数
  const handleCardClick = () => {
    if (onCardCheckBoxClick) {
      onCardCheckBoxClick(goodsData); // 把数据传递给父组件
    }
  };

  // 收藏/取消收藏商品
  const handleStar = async (record: MarketGoodsSpuCardVO) => {
    // 未收藏，就是要加入收藏
    const star = record.favorite === FavoriteStatus.UnFavorite;
    // if (onStarStatus) {
    //   onStarStatus(star);
    // }
    if (star) {
      // 收藏
      const response = await starGoods({
        targetType: MarketUserFavoriteTargetType['市场商品'], // 商品,
        targetId: record.marketGoodsSpuId,
      });

      if (response.success && response.data) {
        msgSuccess(
          <span>
            操作成功，可以在
            <Typography.Link
              href={routerMap.myCollection.route}
              target="_blank"
            >
              【我的收藏-我收藏的商品】
            </Typography.Link>
            中查看
          </span>,
        );
        setGoodsData({
          ...record,
          favorite: FavoriteStatus.Favorite,
        });
      }
    } else {
      // 取消收藏
      const response = await unStarGoods({
        targetType: MarketUserFavoriteTargetType['市场商品'], // 商品,
        targetIdList: [record.marketGoodsSpuId],
      });
      if (response.success && response.data) {
        msgSuccess('已成功从我的收藏中移除');
        if (onStarStatus) {
          onStarStatus(star);
        } else {
          setGoodsData({
            ...record,
            favorite: FavoriteStatus.UnFavorite,
          });
        }
      }
    }
  };

  // 加入/移除待选品库
  const handleAddCandidate = async (record: MarketGoodsSpuCardVO) => {
    // 未选品，就是要加入待选品库，否则就是移除待选品库
    const isUnselected = record.candidateStatus === CandidateStatus.Unselected;
    if (isUnselected) {
      const response = await addCandidatePool({
        ids: record.marketGoodsSpuId,
      });
      if (response.success && response.data) {
        msgSuccess(
          <span>
            加入成功，可以在
            <Typography.Link
              href={routerMap.goodsCandidatePool.route}
              target="_blank"
            >
              【待选品库】
            </Typography.Link>
            中查看
          </span>,
        );
        setGoodsData({
          ...record,
          candidateStatus: CandidateStatus.Candidate,
        });
        void refreshCandidatePoolCount();
      }
    } else {
      const response = await removeCandidatePool({
        ids: `${record.marketGoodsSpuId}`,
      });
      if (response.success && response.data) {
        msgSuccess('已成功从待选品库中移除');
        setGoodsData({
          ...record,
          candidateStatus: CandidateStatus.Unselected,
        });
        void refreshCandidatePoolCount();
      }
    }
  };

  /**
   * 商品加入分销
   */
  const handleAddDistribution = async (record: MarketGoodsSpuCardVO) => {
    const response = await net.fetch(
      bmsMarketGoodsCandidatePoolCardAddDistribution({
        marketGoodsSpuIds: record.marketGoodsSpuId,
        addWay: CandidatePoolAddWay['我的收藏商品'],
        ...inviteParams,
      }),
    );

    const cooperationStatus = response.data?.cooperationStatus;
    if (response.data && !cooperationStatus) {
      msgSuccess(response.message);
      return false;
    }
    if (response.data && cooperationStatus) {
      switch (cooperationStatus as CooperativeStatusEnum) {
        case CooperativeStatusEnum.未合作: {
          // 未合作，返回promise true，调起弹窗
          // 其他情况都不返回true，不弹窗
          return true;
        }
        case CooperativeStatusEnum.已合作: {
          // response.success && response.data这里不能作为判断依据（有可能没有返回data）
          if (response.code === 200) {
            msgSuccess(
              <span>
                加入成功，可以在
                <Typography.Link
                  href={routerMap.distributionGoodsMgmt.route}
                  target="_blank"
                >
                  【商品-分销商品管理】
                </Typography.Link>
                中查看
              </span>,
            );
            setGoodsData({
              ...record,
              candidateStatus: CandidateStatus.Selected,
            });
          }
          return false;
        }
        case CooperativeStatusEnum.待授权: {
          Modal.info({
            title: '温馨提示',
            content: (
              <Typography.Text>
                您当前已经向
                <Typography.Text className="text-primary">
                  【{getValidatedValue(record.companyName)}】
                </Typography.Text>
                申请了合作，请等待对方审核通过后才可操作
              </Typography.Text>
            ),
          });
          return false;
        }
        default: {
          return false;
        }
      }
    }
    return false;
  };

  /** 分销价是否展示[控价]Tag */
  const showPriceControlTag = useMemo(
    () => !!bePriceControlled,
    [bePriceControlled],
  );

  /** 铺货前校验 */
  const onBeforeRollout = useCallback(
    async (platformDistributionSpuId: string) => {
      if (String(targetTenantId) === String(userInfo?.tenantId)) {
        msgWarn('不允许对自己商城的商品操作');
        return false;
      }

      const { success, data } = await mutateRolloutAuthCheck({
        platformDistributionSpuIds: [platformDistributionSpuId],
      });
      if (success && data?.checkResult) {
        const result = Object.values(data.checkResult).at(0);
        const { valid, reason, cooperationStatus, supplierName } = result ?? {};

        if (cooperationStatus === CooperativeStatusEnum['未合作']) {
          return true;
        }

        if (!valid) {
          let content: ReactNode;
          switch (cooperationStatus) {
            case CooperativeStatusEnum['待授权']: {
              content = (
                <Typography.Text>
                  您当前已经向
                  <Typography.Text className="text-primary">
                    【{getValidatedValue(supplierName)}】
                  </Typography.Text>
                  申请了合作，请等待对方审核通过后才可操作
                </Typography.Text>
              );
              break;
            }
            default: {
              content = null;
              break;
            }
          }

          Modal.info({ title: '温馨提示', content: content || reason });
          return false;
        } else {
          platformRolloutRef?.current?.begin({
            targetIds: [platformDistributionSpuId],
          });
          return false;
        }
      } else {
        // 判断出错
        return false;
      }
    },
    [
      mutateRolloutAuthCheck,
      platformRolloutRef,
      targetTenantId,
      userInfo?.tenantId,
    ],
  );

  return (
    <Flex
      onClick={handleGoodsCardClick}
      className={cx(styles.goodsCardContainer, isConcise ? '' : 'bg-white')}
      vertical
    >
      <Flex
        ref={mainRef}
        vertical
        gap={16}
        className={cx(styles.goodsCardMain, {
          [styles.goodsCardMainHover]: !isConcise && isHover,
        })}
      >
        <Flex style={{ position: 'relative' }}>
          <GoodsImage
            preview={false}
            width={widthAndHeight}
            height={widthAndHeight}
            src={goodsData?.mainFirstImg}
            className="!rounded-lg !border-none"
          />
          <Condition visible={!isConcise}>
            {checkboxProps ? (
              <div className={styles.checkbox}>
                <Checkbox
                  {...checkboxProps}
                  onClick={(e) => {
                    stopPropagation(e);
                    // 传递数据
                    handleCardClick();
                  }}
                />
              </div>
            ) : null}
            {/* 已收藏的图标需要在卡片中常显，因此加一个副本组件 */}
            <Condition visible={favorite === FavoriteStatus.Favorite}>
              <Tooltip title="取消收藏">
                <Flex
                  justify="center"
                  align="center"
                  className={cx(styles.unStar, styles.copyStar, {
                    [styles.star]: !!favorite,
                  })}
                >
                  <StarFilled />
                </Flex>
              </Tooltip>
            </Condition>
            <Flex
              vertical
              className={styles.actionsArea}
              justify="space-between"
            >
              <Flex justify="end">
                <Tooltip title={favorite ? '取消收藏' : '收藏'}>
                  <Flex
                    justify="center"
                    align="center"
                    className={cx(styles.unStar, {
                      [styles.star]: !!favorite,
                    })}
                    onClick={(e) => {
                      stopPropagation(e);
                      handleStar?.(goodsData);
                    }}
                  >
                    {favorite ? <StarFilled /> : <StarOutlined />}
                  </Flex>
                </Tooltip>
              </Flex>
              <Flex justify="space-between">
                <Flex flex={1}>
                  <AddDistribution
                    data={{
                      candidateStatus: goodsData.candidateStatus,
                      customerName: goodsData.companyName ?? '',
                      platformDistributionSpuId,
                      cooperateStatus,
                    }}
                    onBeforeRollout={onBeforeRollout}
                    onAddDistribution={() => {
                      return handleAddDistribution?.(goodsData);
                    }}
                    onAddCandidate={() => {
                      handleAddCandidate?.(goodsData);
                    }}
                    onApplyCooperation={async (params: {
                      contact?: string;
                      mobile?: string;
                      applyInfo?: string;
                    }) => {
                      const response = await mutateApplyCooperation({
                        supplierTenantId: goodsData.tenantId ?? '',
                        distributorTenantContact: params.contact ?? '',
                        distributorTenantMobile: params.mobile ?? '',
                        distributorTenantApplyInfo: params.applyInfo ?? '',
                      });
                      return response.success;
                    }}
                  />
                </Flex>
              </Flex>
            </Flex>
          </Condition>
        </Flex>
        <Flex
          vertical
          gap={4}
          style={
            isConcise
              ? {
                  height: 80, // 简洁卡片高度80
                }
              : {
                  height: 108, // 普通卡片要展示折扣库存
                  margin: '0 12px 16px 12px',
                }
          }
        >
          <Flex>
            <CombinationGoodTag
              distributionPrice={goodsData.minDistributionPrice}
              combinationType={goodsData.type}
              id={goodsData.goodsSpuId}
            />
            <Text className={styles.goodsName} ellipsis>
              {platformDistributionSpuName}
            </Text>
          </Flex>
          {emptyTagNeedHeight && !tagList.length ? (
            <div className="h-[22px]" />
          ) : (
            <TagGroup
              value={tagList.map((tag) => ({
                label: tag.tagName ?? '',
                key: tag.id ?? '',
              }))}
            />
          )}
          {/* 简介模式卡片 价格样式 */}
          <Condition visible={isConcise}>
            <Flex gap={8} align="center">
              <ProductPrice
                clearZero
                price={minDistributionPrice}
                maxPrice={maxDistributionPrice}
              />
              <Condition visible={!!pricingPrice}>
                <Text delete type="secondary">
                  {symbols.yuan}
                  {clearSuffixZero(pricingPrice)}
                </Text>
              </Condition>
            </Flex>
          </Condition>
          <Condition visible={!isConcise}>
            <Flex
              justify="space-between"
              align="end"
              wrap
              className="h-[29px] w-[222px] overflow-hidden"
            >
              <Flex align="baseline" className="leading-[28px]">
                <Text className="text-sm text-description">分销价：</Text>
                <ProductPrice
                  clearZero
                  price={minDistributionPrice}
                  maxPrice={maxDistributionPrice}
                />
                {showPriceControlTag ? (
                  <PriceControlTag
                    platformDistributionSpuId={goodsSpuId}
                    isProvider={false}
                    inMall
                  />
                ) : null}
              </Flex>
              <Text
                delete
                ellipsis
                className="text-right text-sm leading-[28px] text-description"
              >
                定价：{symbols.yuan}
                {clearSuffixZero(pricingPrice)}
              </Text>
            </Flex>
            <Flex justify="space-between">
              <DiscountTag
                minDistributionPrice={minDistributionPrice}
                pricingPrice={pricingPrice}
              />
              <StockTag stock={goodsData?.stock} />
            </Flex>
          </Condition>
        </Flex>
      </Flex>

      {/* 移入显示更多的内容 */}
      {!isConcise ? (
        <Flex
          gap={4}
          ref={moreRef}
          vertical
          className={cx(styles.moreInfo, {
            [styles.moreInfoHover]: isHover,
          })}
        >
          <MoreInfo data={goodsData} />
        </Flex>
      ) : null}
    </Flex>
  );
};
