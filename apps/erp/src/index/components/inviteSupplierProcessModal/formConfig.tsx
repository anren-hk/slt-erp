import { SetMerchantTag } from '@/components/biz';
import {
  QuestionCircleFilled,
  QuestionCircleOutlined,
  Tooltip,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { userCodeRegexp } from '@slt/base-utils';
import { SelectTagModalUseCase } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelect,
  BasicTagType,
  userLikeName,
} from '@slt/services';
import { DistributorLevelEnum, enumToOptions } from '@slt/utils';

export const baseInfoConfigs: FormItemConfigDTO[] = [
  {
    key: 'merchantCustomName',
    type: 'input',
    fieldProps: {
      maxLength: 50,
    },
    formItemProps: {
      label: '客户名称',
      name: 'merchantCustomName',
      rules: [{ required: true, message: '客户名称不能为空' }],
    },
  },
  {
    key: 'merchantNo',
    type: 'input',
    formItemProps: {
      label: (
        <span>
          客户编码
          <Tooltip title="此编码为用户自定义，需注意不允许重复">
            <QuestionCircleFilled className="pl-xxs text-description" />
          </Tooltip>
        </span>
      ),
      name: 'merchantNo',
      rules: [
        { required: true, message: '客户编码不能为空' },
        {
          pattern: userCodeRegexp,
          message: '客户编码支持中文、英文（大小写）、数字, 且长度不超过50',
        },
      ],
    },
    fieldProps: {
      placeholder: '请输入客户编码',
    },
  },
  {
    key: 'tagList',
    renderFormItem: () => (
      <SetMerchantTag
        useCase={SelectTagModalUseCase['客户']}
        tagType={BasicTagType['客户标签']}
      />
    ),
    formItemProps: {
      label: '客户标签',
      name: 'tagList',
    },
  },
  {
    key: 'sales',
    type: 'staffSelect',
    fieldProps: {
      labelInValue: true,
      request: userLikeName,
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
      rules: [{ required: true, message: '折扣等级不能为空' }],
    },
  },
  {
    key: 'lastProxyDelivery',
    type: 'switch',
    formItemProps: {
      label: '极速代发',
      name: 'lastProxyDelivery',
      extra:
        '客户的商品编码不一致、供应商库存不足、客户账户金额不足，都可顺畅推单',
    },
    colProps: {
      span: 24,
    },
  },
  {
    key: 'remark',
    type: 'textarea',
    formItemProps: {
      label: '备注',
      name: 'remark',
    },
    fieldProps: {
      maxLength: 255,
    },
    colProps: {
      span: 24,
    },
  },
];

export const cooperationInviteConfigs: FormItemConfigDTO[] = [
  {
    key: 'merchantCustomName',
    type: 'apiSelect',
    fieldProps: {
      fieldNames: { label: 'key', value: 'extra' },
      request: basicDistributorMerchantSelect,
      params: {
        distributorTenantIdIsNull: true,
        enable: true,
        merchantCustomerType: [1, 2, 3],
      },
      labelInValue: true,
    },
    formItemProps: {
      label: '关联客户',
      name: 'merchantCustomName',
    },
  },
];
