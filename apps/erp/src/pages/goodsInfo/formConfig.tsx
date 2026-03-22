import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { inputNumberProps, type FormItemConfigDTO } from '@slt/base-ui';
import { GoodsCategoryCascader } from '@slt/biz-ui';

/** 修改基本信息 */
export const getEditBaseInfoConfigs = ({
  openTaxRate,
}: {
  openTaxRate?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: 'categoryCode',
      formItemProps: {
        label: '商家自建分类',
        name: 'categoryCode',
        labelCol: { span: 6 },
      },
      renderFormItem: () => (
        <MerchantCreateCategorySelect type={CategoryTreeTypeEnum.Goods} />
      ),
    },
    {
      key: 'bookCategoryId',
      formItemProps: {
        label: '选品市场分类',
        name: 'bookCategoryId',
      },
      renderFormItem: () => <GoodsCategoryCascader showSearch />,
    },
    ...(openTaxRate
      ? [
          {
            key: 'taxRate',
            type: 'inputNumber',
            formItemProps: {
              label: '商品税率(%)',
              name: 'taxRate',
              labelCol: { span: 6 },
            },
            fieldProps: {
              placeholder: '请输入',
              ...inputNumberProps.taxRate,
            },
          },
        ]
      : []),
    {
      key: 'goodsRemarks',
      type: 'textarea',
      formItemProps: {
        label: '商品备注',
        name: 'goodsRemarks',
        labelCol: { span: 6 },
      },
      fieldProps: {
        placeholder: '请输入',
        maxLength: 100,
        showCount: true,
      },
    },
  ];
};

/** 添加商品名称前后缀 */
export const getAddGoodsNameFixConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'modifyType',
      type: 'select',
      formItemProps: {
        label: '添加方式',
        name: 'modifyType',
      },
      fieldProps: {
        options: [
          { label: '添加前缀', value: 1 },
          { label: '添加后缀', value: 2 },
        ],
      },
      colProps: {
        span: 7,
      },
    },
    {
      key: 'modifyName',
      type: 'input',
      formItemProps: {
        name: 'modifyName',
        rules: [{ required: true, message: '请输入' }],
      },
      fieldProps: {
        placeholder: '请输入',
        showCount: true,
        maxLength: 50,
      },
      colProps: {
        span: 17,
      },
    },
  ];
};
