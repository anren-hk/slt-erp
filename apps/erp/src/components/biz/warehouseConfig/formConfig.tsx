import type { FormItemConfigDTO } from '@slt/base-ui';
import { AreaCompact } from '@slt/biz-ui';
import { mobileRegexp } from '@slt/base-utils';
import { enumToOptions } from '@slt/utils';
import { WarehouseTypeEnum } from '@/pages/warehouseMgmt/constants';
import { MerchantCreateCategorySelect } from '../appConfigForm/formComponents/MerchantCreateCategorySelect';
import { CategoryTreeTypeEnum } from '@/constants/common';

export const genWarehouseBaseInfoConfigs = ({
  onWarehouseNameBlur,
}: {
  onWarehouseNameBlur: () => void;
}): FormItemConfigDTO[] => {
  return [
    {
      key: 'warehouseName',
      type: 'input',
      fieldProps: {
        maxLength: 100,
        onBlur: onWarehouseNameBlur,
      },
      formItemProps: {
        label: '仓库名称',
        name: 'warehouseName',
        rules: [{ required: true, message: '请输入仓库名称' }],
      },
    },
    {
      key: 'warehouseNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '仓库编码',
        name: 'warehouseNo',
        rules: [{ required: true, message: '请输入仓库编码' }],
      },
    },
    {
      key: 'warehouseType',
      type: 'select',
      fieldProps: {
        maxLength: 50,
        options: enumToOptions(WarehouseTypeEnum),
      },
      formItemProps: {
        label: '仓库类型',
        name: 'warehouseType',
        rules: [{ required: true, message: '请选择仓库类型' }],
        initialValue: WarehouseTypeEnum.实物仓,
      },
    },
    {
      key: 'category',
      formItemProps: {
        label: '仓库分类',
        name: 'category',
      },
      renderFormItem: () => (
        <MerchantCreateCategorySelect
          type={CategoryTreeTypeEnum.Warehouse}
          title="仓库分类"
          maxLabelLength={20}
        />
      ),
    },
    {
      key: 'warehouseShortName',
      type: 'input',
      fieldProps: {
        maxLength: 100,
      },
      formItemProps: {
        label: '简称',
        name: 'warehouseShortName',
      },
    },
    {
      key: 'spellCode',
      type: 'input',
      fieldProps: {
        maxLength: 100,
      },
      formItemProps: {
        label: '拼音码',
        name: 'spellCode',
      },
    },
    {
      key: 'remark',
      type: 'input',
      fieldProps: {
        maxLength: 255,
      },
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
    },
  ];
};

export const warehouseSendInfoConfigs: FormItemConfigDTO[] = [
  {
    type: 'input',
    fieldProps: {
      maxLength: 20,
    },
    formItemProps: {
      label: '联系人',
      name: ['sendInfo', 'contactName'],
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '联系方式',
      name: ['sendInfo', 'mobile'],
      rules: [
        {
          pattern: mobileRegexp,
          message: '手机号格式不正确',
        },
      ],
    },
  },
  {
    formItemProps: {
      label: '联系地址',
      name: ['sendInfo', 'addressId'],
    },
    renderFormItem: () => (
      <AreaCompact
        addressName={['sendInfo', 'addressId']}
        detailName={['sendInfo', 'detailAddress']}
        addressCascaderProps={{
          placeholder: '请选择寄件人地址',
        }}
      />
    ),
    colProps: {
      span: 12,
    },
  },
];

export const warehouseCollectionInfoConfigs: FormItemConfigDTO[] = [
  {
    type: 'input',
    fieldProps: {
      maxLength: 20,
    },
    formItemProps: {
      label: '联系人',
      name: ['collectionInfo', 'contactName'],
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '联系方式',
      name: ['collectionInfo', 'mobile'],
      rules: [
        {
          pattern: mobileRegexp,
          message: '手机号格式不正确',
        },
      ],
    },
  },
  {
    formItemProps: {
      label: '联系地址',
      name: ['collectionInfo', 'addressId'],
    },
    renderFormItem: () => (
      <AreaCompact
        addressName={['collectionInfo', 'addressId']}
        detailName={['collectionInfo', 'detailAddress']}
      />
    ),
    colProps: {
      span: 12,
    },
  },
];
