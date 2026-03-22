import { PlatformBizType } from '@/hooks/data/usePlatformList';
import { enumTransformArray } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicCommonPlatformList,
  bmsMarketCommonSupplierList,
  CoverFareStatus,
  SupplierListType,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';

export const queryFormList: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '商品名称',
      name: 'searchKey',
    },
  },
  {
    type: 'supplierSelect',
    formItemProps: {
      label: '供应商',
      name: 'supplierTenantId',
    },
    fieldProps: {
      searchKey: 'supplierName',
      placeholder: '请选择供应商',
      request: bmsMarketCommonSupplierList,
      params: {
        supplierListType: SupplierListType['CandidateSuppliers'],
      },
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '合作状态',
      name: 'cooperateStatus',
    },
    fieldProps: {
      options: enumTransformArray<{ value: CooperativeStatusEnum }>(
        CooperativeStatusEnum,
      ).filter((r) => r.value !== CooperativeStatusEnum['待审核']),
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '资料完善',
      name: 'platformDataCompleteList',
    },
    fieldProps: {
      request: basicCommonPlatformList,
      params: {
        type: PlatformBizType.DataComplete,
      },
      fieldNames: { label: 'name', value: 'code' },
      placeholder: '请选择资料完善平台',
      mode: 'multiple',
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '禁售平台',
      name: 'platformProhibitList',
    },
    fieldProps: {
      request: basicCommonPlatformList,
      params: {
        type: PlatformBizType.SalePlatform,
      },
      fieldNames: { label: 'name', value: 'code' },
      placeholder: '请选择禁售平台',
      mode: 'multiple',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '运费',
      name: 'coverFareStatus',
    },
    fieldProps: {
      options: enumTransformArray(CoverFareStatus),
      placeholder: '请选择',
    },
  },
];
