import { GoodsImage, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { GoodsSkuDistributionType } from '../addGoodsModal/constants';

export const getTableColumns = (
  distributionType: GoodsSkuDistributionType,
): Array<TableColumnType<CommonRecord>> => {
  return [
    {
      title:
        distributionType === GoodsSkuDistributionType.商品
          ? '商品编码'
          : '组合编码',

      key: 'goodsNo',
      width: 200,
    },
    {
      title:
        distributionType === GoodsSkuDistributionType.商品
          ? '商品名称'
          : '组合名称',
      key: 'goodsName',
      width: 200,
    },

    {
      title: '选品市场分类',
      key: 'bookCategoryName',
      hidden: distributionType !== GoodsSkuDistributionType.商品,
    },
    {
      title: '定价',
      key: 'price',
      width: 200,
      hidden: distributionType !== GoodsSkuDistributionType.商品,
    },
  ];
};

export const getSearchColumns = (
  distributionType: GoodsSkuDistributionType,
): Array<QueryFormListItem> => {
  return [
    {
      type: 'input',
      formItemProps: {
        name: 'commonQuery',
      },
      fieldProps: {
        placeholder:
          distributionType !== GoodsSkuDistributionType.商品
            ? '输入组合名称/组合编码'
            : '输入商品名称/商品编码',
      },
    },
  ];
};
