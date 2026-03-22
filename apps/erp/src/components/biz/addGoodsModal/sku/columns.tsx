import { GoodsImage, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type QueryFormListItem } from '@slt/biz-ui';
import { DistributionTypeEnum, PLACEHOLDER } from '@slt/utils';
import { GoodsSkuDistributionType } from '../constants';

/**
 * @deprecated 使用GoodsTableSelect组件里的getModalTableColumns
 */
export const getTableColumns = (props: {
  isCombine: boolean;
  distributionType: string;
}): Array<TableColumnType<CommonRecord>> => {
  const { isCombine, distributionType } = props;

  if (isCombine || distributionType === GoodsSkuDistributionType.分销组合) {
    /** 组合商品列表 */
    const groupGoodsTableColumns: Array<TableColumnType<CommonRecord>> = [
      {
        title: '主图',
        key: 'firstMainPicUrl',
        render: (url) => {
          return url ? (
            <GoodsImage size="small" key={url} src={url} />
          ) : (
            PLACEHOLDER
          );
        },
      },
      { title: '组合名称', key: 'goodsName', width: 150 },
      { title: '组合编码', key: 'goodsNo', width: 150 },
      {
        title: '组合条码',
        key: 'barcode',
        width: 100,
      },
    ];
    return groupGoodsTableColumns;
  }

  return [
    {
      title: '规格图',
      key: 'skuImg',
      render: (_, record) => {
        const url = record.specPicUrlList?.[0]?.url;
        if (url) {
          return <GoodsImage size="small" key={url} src={url} />;
        }
      },
    },
    { title: '商品名称', key: 'goodsName' },
    { title: '商品编码', key: 'goodsNo' },
    { title: '规格名称', key: 'goodsSkuName' },
    { title: '规格编码', key: 'goodsSkuNo' },
    ...(distributionType === GoodsSkuDistributionType.分销
      ? [{ title: '供应商', key: 'supplierName' }]
      : []),
    {
      title: '库存',
      key: 'quantityNo',
      render: (_, record) => {
        const { distributionType, quantityNo, supplierStock } = record;
        let num = 0;
        // 分销商品取供应商库存
        if (distributionType === DistributionTypeEnum.Distribution) {
          num = supplierStock ?? num;
        } else if (distributionType === DistributionTypeEnum.Owned) {
          num = quantityNo ?? num;
        }
        return num;
      },
    },
    { title: '标准售价', key: 'standardPrice' },
    { title: 'ISBN', key: 'isbn' },
    { title: '图书名称', key: 'bookName' },
    { title: '定价', key: 'price' },
    { title: '出版社', key: 'publisherName' },
    { title: '作者', key: 'author' },
    { title: '商品类型', key: 'goodsTypeName' },
    { title: '所属分类', key: 'categoryName' },
    { title: '商品条码', key: 'barcode' },
  ];
};

/**
 * @deprecated 使用GoodsTableSelect组件里的getModalTableSearchColumns
 */
export const getSearchColumns = (props: {
  /**组合品tab */
  isCombine: boolean;
  distributionType: string;
}): Array<QueryFormListItem> => {
  const { isCombine, distributionType } = props;
  return [
    {
      type: 'input',
      formItemProps: {
        name: 'commonQuery',
      },
      fieldProps: {
        placeholder:
          isCombine || distributionType === GoodsSkuDistributionType.分销组合
            ? '请输入组合名称查询'
            : '请输入商品名称/规格名称/ISBN查询',
      },
    },
  ];
};
