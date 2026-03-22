import { SetMerchantTag } from '@/components/biz';
import type { FormItemConfigDTO } from '@slt/base-ui';
import { SelectTagModalUseCase } from '@slt/biz-ui';
import { BasicTagType } from '@slt/services';
import { DistributorLevelEnum, enumToOptions } from '@slt/utils';

export const distributorCooperativeConfigs: FormItemConfigDTO[] = [
  {
    key: 'distributorName',
    type: 'input',
    formItemProps: {
      label: '客户名称',
      name: 'distributorName',
      rules: [{ required: true, message: '客户名称不能为空' }],
    },
  },
  {
    key: 'distributorCode',
    type: 'input',
    formItemProps: {
      label: '客户编码',
      name: 'distributorCode',
      rules: [{ required: true, message: '客户编码不能为空' }],
    },
  },
  {
    key: 'distributorTag',
    renderFormItem: () => (
      <SetMerchantTag
        useCase={SelectTagModalUseCase['客户']}
        tagType={BasicTagType['客户标签']}
      />
    ),
    formItemProps: {
      label: '客户标签',
      name: 'distributorTag',
    },
  },
  {
    key: 'sales',
    type: 'select',
    fieldProps: {
      options: [
        {
          label: '发发',
          value: 1,
        },
        {
          label: '草木',
          value: 2,
        },
      ],
    },
    formItemProps: {
      label: '所属销售',
      name: 'sales',
    },
  },
  {
    key: 'distributorLevel',
    type: 'select',
    fieldProps: {
      options: enumToOptions(DistributorLevelEnum),
    },
    formItemProps: {
      label: '折扣等级',
      name: 'distributorLevel',
    },
    colProps: {
      span: 16,
    },
  },
  // 合作邀请不需要极速代发
  // {
  //   key: 'fastDistribution',
  //   type: 'switch',
  //   formItemProps: {
  //     label: '极速代发',
  //     name: 'fastDistribution',
  //     extra:
  //       '客户的商品编码不一致、供应商库存不足、客户账户金额不足,都可顺畅推单',
  //   },
  //   colProps: {
  //     span: 16,
  //   },
  // },
  {
    key: 'remark',
    type: 'textarea',
    formItemProps: {
      label: '备注',
      name: 'remark',
    },
    colProps: {
      span: 16,
    },
  },
];
