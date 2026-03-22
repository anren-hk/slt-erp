import { Condition, Flex, RightOutlined, Tabs, Typography } from '@slt/base-ui';
import { GoodsDetailTab } from './GoodsDetailTab';
import { OtherDetailTab } from './OtherDetailTab';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';
import { MarketGoodsCard } from '@/components/biz';
import { useQuery } from '@slt/net-query';
import {
  bmsMarketGoodsSpuDistributionMallSearch,
  MarketGoodsSortType,
  OfficialGoodsType,
} from '@slt/services';
import StickyBox from 'react-sticky-box';
import { routerMap } from '@/router/routerMap';
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';

export const GoodsMoreInfo = () => {
  const [inviteParams] = useIsExistInviteParams();
  const { goodsDetail } = useGoodsDetailContext();
  const { data } = useQuery(
    bmsMarketGoodsSpuDistributionMallSearch({
      page: 1,
      pageSize: 3,
      searchBy: 4,
      sortType: MarketGoodsSortType.DistributionMallSort,
      excludeIdList: [goodsDetail?.spu?.id ?? ''],
      distributionMallId: goodsDetail?.spu?.distributionMallId ?? '',
      ...inviteParams,
    }),
    {
      queryOptions: {
        enabled: !!goodsDetail?.spu?.distributionMallId,
      },
    },
  );
  const { list = [] } = data || {};

  return (
    <Flex gap={12}>
      {/* 左侧 其他商品列表 */}
      <Flex
        vertical
        style={{ width: 232, backgroundColor: '#fff', padding: 16 }}
      >
        <Flex justify="space-between" className="mb-base">
          <div className="text-lg font-strong">供应商其他商品</div>
          <Condition visible={list?.length > 0}>
            <Flex justify="center">
              <Typography.Link
                href={`${routerMap.supplierDistributionMall.route}?id=${goodsDetail?.spu?.distributionMallId}`}
                target="_blank"
              >
                查看更多
                <RightOutlined />
              </Typography.Link>
            </Flex>
          </Condition>
        </Flex>
        {list?.map((item) => (
          <MarketGoodsCard
            mode="concise"
            key={item.marketGoodsSpuId}
            data={item}
          />
        ))}
      </Flex>

      {/* 右侧 商品详情 */}
      <Flex flex={1} style={{ backgroundColor: '#fff' }}>
        <Tabs
          renderTabBar={(props, DefaultTabBar) => (
            <StickyBox offsetTop={0} style={{ zIndex: 1 }}>
              <DefaultTabBar
                {...props}
                style={{
                  paddingLeft: 24,
                  backgroundColor: '#fff',
                }}
              />
            </StickyBox>
          )}
          style={{ width: '100%' }}
          items={[
            {
              label: '商品详情',
              key: '商品详情',
              children: <GoodsDetailTab />,
            },
            ...(goodsDetail?.spu?.goodsSpuTypeId !== OfficialGoodsType.非图书
              ? [
                  {
                    label: '其他属性',
                    key: '其他属性',
                    children: <OtherDetailTab />,
                  },
                ]
              : []),
          ]}
        />
      </Flex>
    </Flex>
  );
};
