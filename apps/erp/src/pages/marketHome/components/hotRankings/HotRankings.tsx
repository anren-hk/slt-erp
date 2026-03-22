import { Flex, Spin, Typography } from '@slt/base-ui';
import { RankingItem } from './RankingItem';
import { MoreLink } from '../moreLink/MoreLink';
import { useContentZoneData } from '../../hooks/useContentZoneData';
import { HomepageContentZoneId } from '@slt/services';
import { createStyles } from 'antd-style';

export const HotRankings = () => {
  const { data: { goodsList = [], contentZone } = {}, isLoading } =
    useContentZoneData(HomepageContentZoneId.HotRankings);
  const { styles } = useStyles();

  const handleMoreClick = () => {
    if (!contentZone) {
      return;
    }

    window.open(`/contentZone?id=${contentZone.id}`);
  };

  return (
    <Spin spinning={isLoading} wrapperClassName={styles.hot_rankings_spin}>
      <Flex vertical style={{ padding: 16 }}>
        <Flex justify="space-between" align="center" className="mb-base">
          <Typography.Title level={5} className="!mb-0">
            {contentZone?.name ?? '热销排行榜'}
          </Typography.Title>
          <MoreLink onClick={handleMoreClick} />
        </Flex>
        {goodsList.length ? (
          <Flex vertical flex={1} gap={16}>
            {goodsList.map((item, index) => (
              <RankingItem
                rankIndex={index}
                key={item.marketGoodsSpuId}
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
    hot_rankings_spin: css`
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
