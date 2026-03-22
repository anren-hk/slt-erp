import { Condition, Flex, GoodsImage, Typography } from '@slt/base-ui';
import type { MarketGoodsSpuCardVO } from '@slt/services';
import { clearSuffixZero } from '@slt/utils';
import { RankingIcons } from './RangkingIcons';
import { useStyles } from './styles';
import { ProductPrice } from '@/components/biz';
import { symbols } from '@slt/base-utils';

const { Text } = Typography;

type Props = {
  data: MarketGoodsSpuCardVO;
  rankIndex: number;
};

export const RankingItem = (props: Props) => {
  const { data, rankIndex } = props;
  const { styles, cx } = useStyles();

  return (
    <Flex
      align="center"
      gap={8}
      className={styles.rankingItemContainer}
      onClick={() => {
        window.open(`/goodsDetail?id=${data?.marketGoodsSpuId}`, '_blank');
      }}
    >
      <Flex>{RankingIcons[rankIndex]()}</Flex>
      <Flex gap={12} className={cx(styles.goodsContainer, 'cursor-pointer')}>
        <GoodsImage
          preview={false}
          src={data.mainFirstImg}
          className="!border-none"
        />
        <Flex vertical gap={8} justify="center" className="w-[140px]">
          <Text className={cx(styles.goodsName)} ellipsis>
            {data.platformDistributionSpuName}
          </Text>
          <Flex gap={8} align="baseline">
            <ProductPrice
              clearZero
              price={data.minDistributionPrice}
              maxPrice={data.maxDistributionPrice}
            />
            <Condition visible={!!data.pricingPrice}>
              <Text delete ellipsis type="secondary" className="flex-1">
                {symbols.yuan}
                {clearSuffixZero(data.pricingPrice)}
              </Text>
            </Condition>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
};
