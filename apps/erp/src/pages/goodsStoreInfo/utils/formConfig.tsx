import type { FormItemConfigDTO } from '@slt/base-ui';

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
