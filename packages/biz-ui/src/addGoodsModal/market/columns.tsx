import { GoodsImage, Typography, type TableColumnType } from '@slt/base-ui';
import {
  basicTagListEnable,
  BasicTagType,
  bmsMarketCommonSupplierList,
  SupplierListType,
  type CustomerTagVO,
  type MarketGoodsSpuBossVO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import type { QueryFormListItem } from '../../queryForm/QueryForm.types';

export const tableColumns: Array<TableColumnType<MarketGoodsSpuBossVO>> = [
  {
    title: '图片',
    key: 'mainFirstImg',
    render: (url) => {
      return url ? <GoodsImage src={url} size="small" /> : PLACEHOLDER;
    },
  },
  {
    title: '商品名称',
    key: 'platformDistributionSpuName',
    width: 'remark',
    ellipsis: true,
  },
  { title: 'ISBN', key: 'isbn', width: 'remark', ellipsis: true },
  { title: '所属分类', key: 'categoryName', width: 'remark', ellipsis: true },
  {
    title: '上架供应商',
    key: 'tenantName',
    width: 'remark',
    ellipsis: true,
  },
  {
    title: '标签',
    key: 'tagList',
    width: 'action',
    ellipsis: true,
    render: (tagList?: Array<CustomerTagVO>) => {
      return (
        <Typography.Text>
          {tagList?.length
            ? tagList.map((r) => r.tagName).join('、')
            : PLACEHOLDER}
        </Typography.Text>
      );
    },
  },
];

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '快捷查询',
      name: 'searchKey',
    },
    fieldProps: {
      placeholder: '请输入商品名称、ISBN搜索',
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '供应商',
      name: 'tenantId',
    },
    fieldProps: {
      searchKey: 'supplierName',
      placeholder: '请选择供应商',
      request: bmsMarketCommonSupplierList,
      params: {
        supplierListType: SupplierListType.AllSuppliers,
      },
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '商品标签',
      name: 'tagIdList',
    },
    fieldProps: {
      searchKey: 'tagName',
      request: basicTagListEnable,
      mode: 'multiple',
      params: {
        tagType: BasicTagType['官方标签'],
        enable: true,
      },
    },
  },
];
