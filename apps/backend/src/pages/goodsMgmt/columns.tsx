import type { TableColumnType } from '@slt/base-ui';
import { GoodsImage } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  bossBookPublisherSelectInput,
  goodsMgmtSpuTypeListByPageUrl,
} from '@slt/services';
import { createTimePresets } from './constants';

export const tableColumns: Array<TableColumnType<CommonRecord>> = [
  {
    title: '主图',
    key: 'mainPicList',
    render: (mainPicList) => {
      const src = mainPicList?.[0]?.url;
      return src ? <GoodsImage src={src} size="small" /> : null;
    },
  },
  { title: '商品编码', key: 'goodsNo' },
  { title: '商品名称', key: 'goodsName' },
  { title: '规格编码', key: 'goodsSkuNo' },
  { title: '规格名称', key: 'goodsSkuName' },
  { title: 'ISBN', key: 'isbn' },
  { title: '图书名称', key: 'bookName' },
  { title: '定价', key: 'pricingPrice' },
  { title: '出版社', key: 'publisherName' },
  { title: '作者', key: 'author' },
  { title: '商品类型', key: 'goodsTypeName' },
  { title: '创建企业', key: 'companyName' },
  { title: '创建账号', key: 'createUser' },
  { title: '创建时间', key: 'gmtCreate' },
];

export const searchConfigs: Array<QueryFormListItem> = [
  {
    type: 'batchInput',
    formItemProps: { label: '商品编码', name: 'goodsNoList' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'input',
    formItemProps: { label: '商品名称', name: 'goodsName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'input',
    formItemProps: { label: '图书名称', name: 'booksName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'batchInput',
    formItemProps: { label: 'ISBN', name: 'isbnList' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    formItemProps: {
      label: '出版社',
      name: 'publisherId',
    },
    type: 'apiSelect',
    fieldProps: {
      placeholder: '请选择出版社',
      allowClear: true,
      request: bossBookPublisherSelectInput,
    },
  },
  {
    type: 'input',
    formItemProps: { label: '作者', name: 'author' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'batchInput',
    formItemProps: { label: '规格编码', name: 'goodsSkuNoList' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'input',
    formItemProps: { label: '规格名称', name: 'goodsSkuName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '商品类型',
      name: 'goodsType',
    },
    fieldProps: {
      placeholder: '请选择商品类型',
      allowClear: true,
      request: goodsMgmtSpuTypeListByPageUrl,
      searchKey: 'name',
      params: {
        enable: true,
      },
      fieldNames: {
        label: 'name',
        value: 'id',
        key: 'id',
      },
    },
  },
  {
    type: 'input',
    formItemProps: { label: '创建企业', name: 'companyName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'input',
    formItemProps: { label: '创建账号', name: 'createUserName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    type: 'rangePicker',
    formItemProps: {
      label: '创建时间',
      name: '',
    },
    fieldProps: {
      ranges: createTimePresets,
      showRanges: false,
      showTime: true,
      fieldNames: {
        start: 'createTimeStart',
        end: 'createTimeEnd',
      },
    },
  },
];
