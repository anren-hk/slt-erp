import { Magnifier, PriceControlTag } from '@/components/biz';
import { AddDistributionInDetail } from '@/components/biz/addDistribution/AddDistributionInDetail';
import { IsCoverFare } from '@/components/biz/marketGoodsCard/IsCoverFare';
import { formatLimitRegion } from '@/components/biz/shippingRulesModal/utils';
import { StarButton } from '@/components/biz/marketSupplierInfo/StarButton';
import {
  Button,
  Condition,
  Flex,
  IconList,
  Space,
  TagGroup,
  Typography,
  useDesignToken,
} from '@slt/base-ui';
import { parseJSON, symbols } from '@slt/base-utils';
import { ApplyCooperationModal } from '@slt/biz-ui';
import {
  clearSuffixZero,
  CooperativeStatusEnum,
  NO_GLOBAL_COST_AUTH_TEXT,
} from '@slt/utils';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';
import { useStyles } from './GoodsMainInfo.styles';
import { GoodsMainInfoProvider } from './GoodsMainInfoProvider';
import { OneClickDistribute } from './OneClickDistribute';
import { SkuList } from './SkuList';
import { useGoodsMainInfo } from './useGoodsMainInfo';
import { CombinationGoodTag } from '@/components/biz/marketGoodsCard/components/CombinationGoodTag';
import { DiscountTag } from '@/components/biz/marketGoodsCard/components/DiscountTag';

const { Text, Title } = Typography;

export const GoodsMainInfo = () => {
  const { goodsDetail, mallDetail, setMallDetail } = useGoodsDetailContext();

  const magnifierRef = useRef(null);

  const skuListRef = useRef(null);

  const token = useDesignToken();

  const { styles } = useStyles();

  const {
    handleStar,
    handleApplyCooperation,
    handleAddCandidate,
    handleAddDistribution,
    handleDownloadMaterialPkgWithCooperation,
  } = useGoodsMainInfo();

  const showPriceControlTag = useMemo((): boolean => {
    return (
      /** 分销商品ID有效 */
      !!goodsDetail?.spu?.platformDistributionSpuId &&
      /** 是否展示 */
      !!goodsDetail?.spu?.bePriceControlled
    );
  }, [
    goodsDetail?.spu?.bePriceControlled,
    goodsDetail?.spu?.platformDistributionSpuId,
  ]);

  const imgArr = parseJSON<string[]>(goodsDetail?.spu?.mainImgArr, 'array').map(
    (url) => ({
      url,
    }),
  );

  const skuData = (goodsDetail?.skuList ?? []).map((sku) => ({
    ...sku,
    distributionPrice:
      goodsDetail?.distributionPrice?.distributionPriceDetail?.[
        sku?.platformDistributionSkuId
      ] ?? '-',
  }));

  const [isScrollBottom, setIsScrollBottom] = useState(true);

  const goodsMainInfoRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentElement = goodsMainInfoRef.current as HTMLElement | null;
      if (currentElement) {
        const skuContainerRect = currentElement.getBoundingClientRect();

        const isAtBottom = skuContainerRect.bottom <= window.innerHeight;
        if (isAtBottom) {
          setIsScrollBottom(true);
        } else {
          setIsScrollBottom(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollBottomStyle: CSSProperties = useMemo(() => {
    if (!isScrollBottom) {
      return {
        position: 'sticky',
        bottom: 0,
        width: '100%',
        padding: '12px',
        boxShadow: 'rgba(0, 0, 0, 0.1) 0px 0px 10px 5px',
        background: '#fff',
        borderRadius: '3px',
      };
    } else {
      return {};
    }
  }, [isScrollBottom]);

  const afterSuffix = useMemo(() => {
    const list = Object.values(
      goodsDetail?.distributionPrice?.distributionPriceDetail ?? {},
    );

    const listSet = new Set(list);

    return listSet.size > 1 ? '起' : '';
  }, [goodsDetail?.distributionPrice?.distributionPriceDetail]);

  // 限售地区展示数据
  const limitRegion = useMemo(() => {
    return formatLimitRegion(
      goodsDetail?.fareDetail?.fareDetail?.limitRegionList ?? [],
    );
  }, [goodsDetail?.fareDetail?.fareDetail?.limitRegionList]);

  const distributionPriceRender = useMemo(() => {
    const { minDistributionPrice } = goodsDetail?.distributionPrice ?? {};

    const price = Number(minDistributionPrice);

    if (price === -1) {
      return <span style={{ color: token.colorError }}>合作后查看</span>;
    }

    if (minDistributionPrice === NO_GLOBAL_COST_AUTH_TEXT) {
      return (
        <span style={{ color: token.colorError }}>{minDistributionPrice}</span>
      );
    }

    return (
      <Flex style={{ color: token.colorError }}>
        {symbols.yuan}
        {price !== -2 ? clearSuffixZero(minDistributionPrice) : '-'}
        {price !== -2 && afterSuffix ? afterSuffix : ''}
      </Flex>
    );
  }, [goodsDetail?.distributionPrice, afterSuffix, token.colorError]);

  return (
    <Flex
      gap={24}
      style={{ backgroundColor: '#fff', padding: 16, position: 'relative' }}
    >
      {/* <Affix offsetTop={0}> */}
      <GoodsMainInfoProvider.Provider value={skuListRef?.current}>
        <div
          style={{ position: 'sticky', top: 0, zIndex: 99, height: '570px' }}
        >
          <Magnifier allImg={imgArr} ref={magnifierRef} />
        </div>
      </GoodsMainInfoProvider.Provider>
      {/* </Affix> */}
      <Flex gap={24} flex={1} vertical ref={goodsMainInfoRef}>
        <Flex align="start" justify="space-between">
          <Flex vertical style={{ width: 610 }}>
            <Flex align="center">
              <CombinationGoodTag
                distributionPrice={
                  goodsDetail?.distributionPrice?.minDistributionPrice
                }
                combinationType={goodsDetail?.spu?.type}
                id={goodsDetail?.spu?.goodsSpuId}
              />
              <Title className="!mb-0" level={3}>
                {goodsDetail?.spu?.platformDistributionSpuName}
              </Title>
            </Flex>
            <Flex>
              <TagGroup
                value={
                  goodsDetail?.spu?.tagList?.map((tag) => ({
                    label: tag.tagName,
                    key: tag.id,
                  })) ?? []
                }
              />
            </Flex>
          </Flex>
          <StarButton
            label="收藏商品"
            favorite={goodsDetail?.spu?.favorite}
            onStarClick={handleStar}
          />
        </Flex>
        <TagGroup
          value={goodsDetail?.spu?.tagList?.map((tag) => ({
            label: tag.tagName ?? '',
            key: tag.id ?? '',
          }))}
        />
        <Flex gap={8} vertical>
          <Flex
            align="center"
            style={{ backgroundColor: '#f5f5f5', height: 64 }}
            gap={8}
          >
            <Flex align="center" gap={16}>
              <Flex justify="end" className={styles.infoItemLabel}>
                分销价
              </Flex>
              {distributionPriceRender}
            </Flex>

            {showPriceControlTag ? (
              <PriceControlTag
                platformDistributionSpuId={String(goodsDetail?.spu?.goodsSpuId)}
                isProvider={false}
                inMall
              />
            ) : null}

            <Condition visible={!!goodsDetail?.distributionPrice?.pricingPrice}>
              <Flex>
                <Text type="secondary" delete>
                  定价：¥
                  {clearSuffixZero(
                    goodsDetail?.distributionPrice?.pricingPrice,
                  )}
                </Text>
              </Flex>
            </Condition>
            <DiscountTag
              minDistributionPrice={
                goodsDetail?.distributionPrice?.minDistributionPrice
              }
              pricingPrice={goodsDetail?.distributionPrice?.pricingPrice}
            />
          </Flex>
          <Flex gap={16}>
            <Flex justify="end" align="center" className={styles.infoItemLabel}>
              运费
            </Flex>
            <Flex flex={1} justify="space-between">
              <IsCoverFare
                showEstimate
                data={{
                  coverFareStatus: goodsDetail?.fareDetail?.coverFareStatus,
                  firstFare: goodsDetail?.fareDetail?.firstFare,
                  templateId: goodsDetail?.fareDetail?.fareTemplateId,
                  platformDataId: goodsDetail?.spu?.platformDistributionSpuId,
                }}
              />
            </Flex>
          </Flex>
          <Flex gap={16} align="center">
            <Flex className={styles.infoItemLabel}>限售地区</Flex>
            <Text
              style={{ width: 640 }}
              ellipsis={{
                tooltip: {
                  title: limitRegion,
                },
              }}
            >
              {limitRegion || '暂无'}
            </Text>
          </Flex>
          <Flex gap={16} align="center">
            <Flex className={styles.infoItemLabel}>资料完善</Flex>
            {(goodsDetail?.spu?.platformDataCompleteList ?? []).length > 0 ? (
              <IconList
                iconSize={16}
                list={goodsDetail?.spu?.platformDataCompleteList?.map((p) => ({
                  label: p.name,
                  src: p.logo,
                  key: p.code ?? '',
                }))}
              />
            ) : (
              <Text>暂无</Text>
            )}
          </Flex>
          <Flex gap={16} align="center">
            <Flex className={styles.infoItemLabel}>禁售平台</Flex>
            {(goodsDetail?.spu?.platformProhibitList ?? []).length > 0 ? (
              <IconList
                iconSize={16}
                list={goodsDetail?.spu?.platformProhibitList?.map((p) => ({
                  label: p.name,
                  src: p.logo,
                  key: p.code ?? '',
                }))}
              />
            ) : (
              <Text>暂无</Text>
            )}
          </Flex>
          <Flex gap={16} align="center">
            <Flex className={styles.infoItemLabel}>支持密文</Flex>
            {(goodsDetail?.spu?.platformSupportEncryptList ?? []).length > 0 ? (
              <IconList
                iconSize={16}
                list={goodsDetail?.spu?.platformSupportEncryptList?.map(
                  (p) => ({
                    label: p.name,
                    src: p.logo,
                    key: p.code ?? '',
                  }),
                )}
              />
            ) : (
              <Text>暂无</Text>
            )}
          </Flex>
          <Flex
            gap={16}
            style={{ backgroundColor: '#f5f5f5', padding: '12px 0' }}
          >
            <Flex justify="end" className={styles.infoItemLabel}>
              规格
            </Flex>
            <GoodsMainInfoProvider.Provider value={magnifierRef?.current}>
              <SkuList dataSource={skuData} ref={skuListRef} />
            </GoodsMainInfoProvider.Provider>
          </Flex>
        </Flex>
        <Flex style={scrollBottomStyle}>
          <Space>
            <OneClickDistribute
              data={{
                targetSupplierId: goodsDetail?.spu?.tenantId ?? '',
                marketGoodsSpuId: goodsDetail?.spu?.id ?? '',
                targetSupplierName: mallDetail?.companyName ?? '',
                platformDistributionSpuId:
                  goodsDetail?.spu?.platformDistributionSpuId,
                targetTenantId: mallDetail?.tenantId,
              }}
              onApplySuccess={() => {
                // 申请成功，状态前端先改成待审核
                setMallDetail?.((data) => ({
                  ...data,
                  cooperateStatus: CooperativeStatusEnum.待授权,
                }));
              }}
            />
            <AddDistributionInDetail
              data={{
                candidateStatus: goodsDetail?.spu?.candidateStatus,
                customerName: mallDetail?.companyName ?? '',
              }}
              onAddDistribution={handleAddDistribution}
              onAddCandidate={handleAddCandidate}
              onApplyCooperation={handleApplyCooperation}
            />
            <ApplyCooperationModal
              onBeforeTrigger={handleDownloadMaterialPkgWithCooperation}
              trigger={<Button>下载素材包</Button>}
              customName={mallDetail?.companyName ?? ''}
              onConfirm={handleApplyCooperation}
              maskArea="body"
            />
          </Space>
        </Flex>
      </Flex>
    </Flex>
  );
};
