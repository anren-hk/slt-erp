import {
  ApportionDetailTypeEnum,
  ApportionTypeEnum,
} from '@/components/biz/baseBillDetail/BaseBillDetail.types';
import { expensePurposeOptions } from '@/constants/billTypeAndBusinessTypeOptions';
import type { QueryFormListItem } from '@slt/biz-ui';
import { enumToOptions } from '@slt/utils';

export enum ShareWayEnum {
  '单据金额' = 1,
  '平均分摊' = 2,
}

export const expanseSearchColumns: QueryFormListItem[] = [
  {
    type: 'select',
    fieldProps: {
      mode: 'multiple',
      maxTagCount: 'responsive',
      options: expensePurposeOptions,
    },
    formItemProps: {
      name: 'expensePurposeList',
      label: '费用用途',
    },
  },
  {
    type: 'select',
    fieldProps: {
      options: enumToOptions(ApportionDetailTypeEnum),
    },
    formItemProps: {
      name: 'shareMode',
      label: '分摊方法',
    },
  },
  {
    type: 'select',
    fieldProps: {
      options: enumToOptions(ApportionTypeEnum),
    },
    formItemProps: {
      name: 'shareType',
      label: '分摊类型',
    },
  },
  {
    type: 'select',
    fieldProps: {
      options: enumToOptions(ShareWayEnum),
    },
    formItemProps: {
      name: 'shareWay',
      label: '分摊方式',
    },
  },
];
