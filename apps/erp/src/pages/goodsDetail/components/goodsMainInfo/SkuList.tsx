import { Flex, Image, LeftOutlined, Typography } from '@slt/base-ui';
import type { MarketGoodsSkuVO } from '@slt/services';
import { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import { useStyles } from './GoodsMainInfo.styles';
import { useGoodsMainInfoProvider } from './GoodsMainInfoProvider';
import { formatShowPrice } from '@slt/utils';

type SkuItemProps = {
  data: MarketGoodsSkuVO;
  setCurrentIndex: (index: number) => void;
  currentIndex: number | null;
  index: number;
};

const SkuItem = (props: SkuItemProps) => {
  const {
    data: {
      goodsSkuImg,
      platformDistributionSkuName,
      platformDistributionSkuNo,
      distributionPrice,
      stock = 0,
    },
    index,
    setCurrentIndex,
    currentIndex,
  } = props;

  const goodsMainInfoContext = useGoodsMainInfoProvider();
  const { styles } = useStyles();

  return (
    <Flex>
      <Flex flex={2} gap={8}>
        {/* <GoodsImage src={goodsSkuImg} width={48} height={48} /> */}
        <Image
          preview={false}
          src={goodsSkuImg}
          className={
            currentIndex === index ? 'border border-solid !border-blue-6' : ''
          }
          width={48}
          height={48}
          style={{ cursor: 'pointer' }}
          onClick={() => {
            goodsMainInfoContext?.setThumbnailView?.(goodsSkuImg);
            goodsMainInfoContext?.setMagnifierCurrentIndex?.(null);
            setCurrentIndex(index);
          }}
        />
        <Flex vertical>
          <Typography.Paragraph
            style={{ width: 179, margin: 0 }}
            ellipsis={{ rows: 2 }}
          >
            {platformDistributionSkuName}
          </Typography.Paragraph>
          <Typography.Text type="secondary">
            {platformDistributionSkuNo}
          </Typography.Text>
        </Flex>
      </Flex>

      <Flex gap={8} flex={1}>
        <Flex className={styles.skuItemLabel}>分销价</Flex>
        <Flex className={styles.skuItemValue}>
          {formatShowPrice({ price: distributionPrice, clearZero: true })}
        </Flex>
      </Flex>
      <Flex gap={8} flex={1}>
        <Flex className={styles.skuItemLabel}>库存</Flex>
        <Flex className={styles.skuItemValue}>{stock}个可售</Flex>
      </Flex>
    </Flex>
  );
};

type SkuListProps = {
  dataSource: MarketGoodsSkuVO[];
};

export const SkuList = forwardRef((props: SkuListProps, ref) => {
  const { dataSource } = props;
  const [collapsed, setCollapsed] = useState(true);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  useImperativeHandle(ref, () => ({
    setSkuListCurrentIndex: (index: number | null) => {
      setCurrentIndex(index);
    },
  }));

  const renderData = useMemo(() => {
    if (collapsed) {
      return dataSource.slice(0, 3);
    }
    return dataSource;
  }, [dataSource, collapsed]);

  return (
    <Flex flex={1} vertical>
      <Flex vertical gap={8}>
        {renderData.map((item, index) => (
          <SkuItem
            key={index}
            data={item}
            index={index}
            setCurrentIndex={setCurrentIndex}
            currentIndex={currentIndex}
          />
        ))}
      </Flex>
      {dataSource.length > 3 && collapsed ? (
        <Flex justify="start" className="cursor-pointer pt-xs">
          <Typography.Link onClick={() => setCollapsed(false)}>
            查看更多
            <LeftOutlined className="rotate-[-90deg] text-base" />
          </Typography.Link>
        </Flex>
      ) : null}
    </Flex>
  );
});
