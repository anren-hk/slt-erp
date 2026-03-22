import {
  Anchor,
  Condition,
  Descriptions,
  Partition,
  Typography,
} from '@slt/base-ui';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';
import { parseJSON } from '@slt/base-utils';
import { useStyles } from './GoodsDetailTab.styles';
import { useMemo, useState } from 'react';
import type { MarketGoodsSpuInfoVO } from '@slt/services';

const richTextItems: { key: keyof MarketGoodsSpuInfoVO; title: string }[] = [
  {
    key: 'catalogue',
    title: '目录',
  },
  {
    key: 'authorIntroduction',
    title: '作者简介',
  },
  {
    key: 'editorRecommendation',
    title: '编辑推荐',
  },
  {
    key: 'contentIntroduction',
    title: '内容简介',
  },
  {
    key: 'mediaComment',
    title: '媒体评价',
  },
  {
    key: 'awardInformation',
    title: '获奖信息',
  },
];

export const GoodsDetailTab = () => {
  const { goodsDetail } = useGoodsDetailContext();

  const [affixed, setAffixed] = useState(false);

  const items = [
    {
      label: '商品编码',
      key: 'platformDistributionSpuNo',
      children: goodsDetail?.spu?.platformDistributionSpuNo ?? '-',
    },
    {
      label: 'ISBN',
      key: 'isbn',
      children: goodsDetail?.spu?.isbn ?? '-',
    },
    {
      label: '作者',
      key: 'author',
      children: goodsDetail?.spu?.author ?? '-',
    },
    {
      label: '出版社',
      key: 'publisherName',
      children: goodsDetail?.spu?.publisherName ?? '-',
    },
    {
      label: '出版时间',
      key: 'publicationTime',
      children: goodsDetail?.spu?.publicationTime ?? '-',
    },
    {
      label: '商品类目',
      key: 'categoryName',
      children: goodsDetail?.spu?.categoryName ?? '-',
    },
    {
      label: 'CIP',
      key: 'cip',
      children: goodsDetail?.spuInfo?.cip ?? '-',
    },
    {
      label: '副书名',
      key: 'subtitle',
      children: goodsDetail?.spuInfo?.subtitle ?? '-',
    },
    {
      label: '中图分类号',
      key: 'chinaClassificationNumber',
      children: goodsDetail?.spuInfo?.chinaClassificationNumber ?? '-',
    },
  ];

  const goodsDetailImgs = parseJSON<string[]>(
    goodsDetail?.spu?.detailImgArr,
    'array',
  );

  const { styles, cx } = useStyles();

  const anchorItems = useMemo(() => {
    return [
      {
        key: 'properties',
        href: '#properties',
        title: '商品属性',
      },
      {
        key: 'goodsDetailImgs',
        href: '#goodsDetailImgs',
        title: '商品描述',
      },
      {
        key: 'catalogue',
        href: '#catalogue',
        title: '目录',
      },
      {
        key: 'authorIntroduction',
        href: '#authorIntroduction',
        title: '作者简介',
      },
      {
        key: 'editorRecommendation',
        href: '#editorRecommendation',
        title: '编辑推荐',
      },
      {
        key: 'contentIntroduction',
        href: '#contentIntroduction',
        title: '内容简介',
      },
      {
        key: 'mediaComment',
        href: '#mediaComment',
        title: '媒体评价',
      },
      {
        key: 'awardInformation',
        href: '#awardInformation',
        title: '获奖信息',
      },
    ].filter((item) => {
      if (item.key === 'properties') {
        return true;
      } else if (item.key === 'goodsDetailImgs' && goodsDetailImgs.length > 0) {
        return true;
      } else {
        return !!goodsDetail?.spuInfo?.[item.key as keyof MarketGoodsSpuInfoVO];
      }
    });
  }, [goodsDetail?.spuInfo, goodsDetailImgs]);

  return (
    <div className={styles.container}>
      <Partition id="properties" title="商品属性" className="!py-[18px]">
        <Descriptions items={items} />
      </Partition>

      <Condition visible={goodsDetailImgs.length > 0}>
        <Partition id="goodsDetailImgs" title="商品描述" className="!py-[18px]">
          {goodsDetailImgs?.map((img) => (
            <img style={{ maxWidth: '1014px' }} key={img} src={img} alt="" />
          ))}
        </Partition>
      </Condition>

      {richTextItems.map((r) => (
        <Condition key={r.key} visible={!!goodsDetail?.spuInfo?.[r.key]}>
          <Partition id={r.key} title={r.title} className="!py-[18px]">
            <div
              className={styles.rich_text_item}
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{
                __html: goodsDetail?.spuInfo?.[r.key] ?? '',
              }}
            />
          </Partition>
        </Condition>
      ))}

      <div className={styles.priceDescription}>
        <Partition id="priceDesc" title="价格说明" className="!py-[18px]">
          <Typography.Text type="secondary">
            <Typography.Text
              className="font-medium"
              style={{ marginLeft: '2em' }}
            >
              未划线价格：
            </Typography.Text>
            商品在书链通平台上由商家自行设置的销售标价
          </Typography.Text>
          <Typography.Text type="secondary">
            <Typography.Text
              className="font-medium"
              style={{ marginLeft: '2em' }}
            >
              划线价格：
            </Typography.Text>
            图书出版的定价
          </Typography.Text>
        </Partition>
      </div>

      <div
        className={cx(styles.anchorContainer, {
          [styles.anchorAffixed]: affixed,
        })}
      >
        <Anchor
          affix={{
            onChange: (affixed) => {
              setAffixed(!!affixed);
            },
          }}
          offsetTop={60}
          items={anchorItems}
        />
      </div>
    </div>
  );
};
