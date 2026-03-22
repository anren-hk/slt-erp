import { MarketGoodsCard } from '@/components/biz';
import { Flex, Spin, Typography, useDesignToken } from '@slt/base-ui';
import { MoreLink } from '../moreLink/MoreLink';
import { useContentZoneData } from '../../hooks/useContentZoneData';
import { HomepageContentZoneId } from '@slt/services';
import { FireFilled } from './FireFilled';
import { createStyles } from 'antd-style';

export const HotProductsArea = () => {
  const { data: { goodsList = [], contentZone } = {}, isLoading } =
    useContentZoneData(HomepageContentZoneId.HotProducts);

  const handleMoreClick = () => {
    if (!contentZone) {
      return;
    }

    window.open(`/contentZone?id=${contentZone.id}`);
  };

  const token = useDesignToken();
  const { styles } = useStyles();

  return (
    <Spin spinning={isLoading} wrapperClassName={styles.hot_products_area_spin}>
      <Flex flex={1} vertical>
        <Flex justify="space-between" align="center" className="mb-base">
          <Typography.Title level={5} className="!mb-0">
            <Flex gap={8} align="center">
              <FireFilled />
              <Flex style={{ color: token.colorError }}>
                {contentZone?.name ?? '爆品专区'}
              </Flex>
            </Flex>
          </Typography.Title>
          <MoreLink onClick={handleMoreClick} />
        </Flex>
        {goodsList.length ? (
          <Flex gap={52}>
            {goodsList.map((item) => (
              <MarketGoodsCard
                emptyTagNeedHeight
                key={item.marketGoodsSpuId}
                mode="concise"
                data={item}
              />
            ))}
          </Flex>
        ) : (
          <Flex align="center" justify="center" className="flex-1">
            <span className="text-sm text-description">暂无数据</span>
          </Flex>
        )}
      </Flex>
    </Spin>
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    hot_products_area_spin: css`
      width: 100%;
      height: 100%;

      .${prefixCls}-spin-container {
        height: 100%;

        & > .ant-flex {
          height: 100%;
        }
      }
    `,
  };
});
