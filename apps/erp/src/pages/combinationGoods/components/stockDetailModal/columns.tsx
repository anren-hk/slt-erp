import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { enumToOptions, PLACEHOLDER, WarehouseTypeEnum } from '@slt/utils';
import type { QueryFormListItem } from '@slt/biz-ui';

// 组合商品列表
export const getCombineColumns = (props: {
  goodsNo?: string;
  goodsName?: string;
}) => {
  const { goodsNo, goodsName } = props || {};
  return [
    {
      title: '仓库',
      key: 'warehouseName',
    },

    {
      title: '组合编码',
      key: 'goodsNo',
      render: () => {
        return <span>{goodsNo || PLACEHOLDER}</span>;
      },
    },
    {
      title: '组合名称',
      key: 'goodsName',
      render: () => {
        return <span>{goodsName || PLACEHOLDER}</span>;
      },
    },
    {
      title: '实际库存',
      key: 'realStockNum',
    },
    {
      title: '可销售库存',
      key: 'saleStockNum',
    },
    {
      title: '可发货库存',
      key: 'deliverStockNum',
    },
  ];
};

// 组合商品明细列表
export const getCombineDetailColumns = (props: {
  goodsName?: string;
  goodsNo?: string;
  goodsSkuNo?: string;
  goodsSkuName?: string;
}) => {
  const { goodsNo, goodsName, goodsSkuNo, goodsSkuName } = props || {};
  return [
    {
      title: '仓库',
      key: 'warehouseName',
    },
    {
      title: '商品名称',
      key: 'goodsName',
      render: () => {
        return <span>{goodsName || PLACEHOLDER}</span>;
      },
    },
    {
      title: '商品编码',
      key: 'goodsNo',
      render: () => {
        return <span>{goodsNo || PLACEHOLDER}</span>;
      },
    },
    {
      title: '规格编码',
      key: 'goodsSkuNo',
      render: () => {
        return <span>{goodsSkuNo || PLACEHOLDER}</span>;
      },
    },
    {
      title: '规格名称',
      key: 'goodsSkuName',
      render: () => {
        return <span>{goodsSkuName || PLACEHOLDER}</span>;
      },
    },
    {
      title: '实际库存',
      key: 'realStockNum',
    },
    {
      title: '可销售库存',
      key: 'saleStockNum',
    },
    {
      title: '可发货库存',
      key: 'deliverStockNum',
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'warehouseSelect',
      fieldProps: {
        allowClear: true,
        fieldNames: { label: 'label', value: 'value' },
        maxTagCount: 'responsive',
        mode: 'multiple',
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseIdsList',
      },
    },
    {
      key: 'warehouseType',
      type: 'select',
      formItemProps: {
        label: '仓库类型',
        name: 'warehouseType',
      },
      fieldProps: {
        options: enumToOptions(WarehouseTypeEnum),
      },
    },
    {
      key: 'categoryId',
      type: 'merchantCreateCategorySelect',
      formItemProps: {
        label: '仓库分类',
        name: 'categoryId',
      },
      fieldProps: {
        title: '仓库分类',
        type: CategoryTreeTypeEnum.Warehouse,
        showUnCategorized: true,
      },
    },
  ];
};
