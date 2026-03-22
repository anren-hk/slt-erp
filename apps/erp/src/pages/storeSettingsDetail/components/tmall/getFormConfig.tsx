import type { FormItemConfigDTO } from '@slt/base-ui';
import { Flex, Typography, SysTooltip, Form } from '@slt/base-ui';
import { PriceInput } from '../PriceInput';
import { PriceSetting } from '../PriceSetting';
import { StockNumber } from '../StockNumber';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';
import { DeliveryTimeInput } from './DeliveryTimeInput';
import { ShippingLocation } from './ShippingLocation';
import { tmallFareTemplateAddUrl } from '@/components/biz/platformRollout/rolloutSettings/constants';
import { FreightFee } from './FreightFee';

// 获取基础配置项共享数据
export const getConfigCommon = (context: 'detail' | 'modal' = 'detail') => {
  const LABEL_WIDTH = context === 'detail' ? 120 : 90;

  return {
    labelWidth: LABEL_WIDTH,
    proportion: 1,
  };
};

// ====================== 基础设置部分 ======================

/**
 * 标题设置表单项配置
 */
export const getTitleCutOffConfig = (): FormItemConfigDTO => {
  return {
    type: 'checkbox',
    formItemProps: {
      label: '标题设置',
      name: 'titleCutOff',
      valuePropName: 'checked',
    },
    fieldProps: {
      children: '商品标题过长自动截取（60个汉字/120个字符）',
    },
  };
};

const getSkuNameCutOffConfig = (): FormItemConfigDTO => {
  return {
    type: 'checkbox',
    formItemProps: {
      label: '规格名称',
      name: 'skuNameCutOff',
      valuePropName: 'checked',
    },
    fieldProps: {
      children: '规格名称过长自动截取（50个汉字/100个字符）',
    },
  };
};

/**
 * 上架方式表单项配置
 */
export const getIsOnShelfConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '上架方式',
      name: 'itemStatus',
      initialValue: 2,
      rules:
        context === 'modal'
          ? [{ required: true, message: '请选择上架方式' }]
          : undefined,
    },
    fieldProps: {
      options: [
        { label: '立即上架', value: 0 },
        { label: '放入仓库', value: 2 },
      ],
    },
  };
};

/**
 * 获取基础设置表单项配置列表
 */
export const getBasicSettingsConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗可能只需要上架方式
  if (context === 'modal') {
    return [getIsOnShelfConfig()];
  }

  // 详情页展示完整配置
  return [
    getTitleCutOffConfig(),
    getSkuNameCutOffConfig(),
    getIsOnShelfConfig(),
  ];
};

// ====================== 价格与库存部分 ======================

/**
 * 平台铺货资料售价表单项配置
 */
export const getPdgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '平台铺货资料售价',
      tooltip:
        '该设置为维护平台铺货资料时，规格的售价根据设置的公式计算价格自动带入，同时也支持在铺货资料中手动修改并保存在铺货资料中',
      name: 'pdgPriceConf',
      initialValue: {
        priceType: 1,
        priceProportion: 100,
        priceExtraType: 1,
        priceExtraValue: 0,
      },
    },
    renderFormItem: () => (
      <PriceInput
        options={[
          { label: '标准售价', value: 1 },
          { label: '定价', value: 6 },
          { label: '基础分销价', value: 2 },
          { label: '成本价', value: 3 },
          { label: '最低售价', value: 4 },
        ]}
      />
    ),
  };
};

/**
 * 分销商品铺货售价表单项配置
 */
export const getDgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '分销商品铺货售价',
      tooltip: '该设置是在选品市场/分销商品管理中将商品铺货到电商平台的售价',
      name: 'dgPriceConf',
      initialValue: {
        priceType: 1,
        priceProportion: 100,
        priceExtraType: 1,
        priceExtraValue: 0,
      },
    },
    renderFormItem: () => (
      <PriceInput
        options={[
          { label: '标准售价', value: 1 },
          { label: '定价', value: 6 },
          { label: '最低售价', value: 4 },
          { label: '分销价', value: 5 },
        ]}
      />
    ),
  };
};

/**
 * 价格设置表单项配置
 */
export const getPriceSettingConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: ' ',
    },
    renderFormItem: () => <PriceSetting />,
  };
};

/**
 * 铺货资料库存取值表单项配置
 */
export const getStockValueConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '铺货资料库存取值',
      name: 'stockValue',
      initialValue: 2,
    },
    fieldProps: {
      options: [
        {
          label: (
            <Flex gap={4} align="center">
              <Typography.Text>平台资料库存</Typography.Text>
              <SysTooltip title="如果维护平台铺货资料时，则取的平台资料SKU库存，作为铺货时的库存；如果在分销商品中铺货时则取供应商库存进行铺货" />
            </Flex>
          ),
          value: 1,
        },
        { label: '自定义库存', value: 2 },
      ],
    },
  };
};

/**
 * 自定义库存表单项配置
 */
export const getStockCustomCountConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: ' ',
      extra:
        '（此值应用于商品铺货时，对商品各SKU的库存初始化值，最大值为1000000）',
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'stockValue',
          fieldValue: [2],
        },
      ],
    },
    renderFormItem: () => (
      <StockNumber
        initialValue={1000000}
        min={0}
        max={1000000}
        name="stockCustomCount"
        required
      />
    ),
  };
};

/**
 * 库存扣减方式表单项配置
 */
export const getSubStockConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '拍下减库存',
      name: 'subStock',
      initialValue: 0,
      rules:
        context === 'modal'
          ? [{ required: true, message: '请选择拍下减库存' }]
          : undefined,
    },
    fieldProps: {
      options: [
        { label: '是', value: 1 },
        { label: '否（付款减库存）', value: 0 },
      ],
    },
  };
};

/**
 * 发货地表单项配置
 */
export const getLocationConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '发货地',
      name: 'locationConf',
      wrapperCol: { span: 8 },
    },
    renderFormItem: () => <ShippingLocation />,
  };
};

/**
 * 发货时效表单项配置
 * @description 暂时没找到字段
 */
// export const getDeliveryTimeTypeConfig = (): FormItemConfigDTO => {
//   return {
//     type: 'radio',
//     formItemProps: {
//       label: '发货时效',
//       name: 'deliveryTimeType',
//       initialValue: 0,
//     },
//     fieldProps: {
//       options: [
//         { label: '今日发', value: '3' },
//         { label: '48小时', value: 0 },
//         { label: '大于48小时', value: 2 },
//       ],
//     },
//   };
// };

/**
 * 大于48小时发货时效表单项配置
 * @description 暂时没找到字段
 */
// export const getTbDeliveryTimeConfig = (): FormItemConfigDTO => {
//   return {
//     formItemProps: {
//       label: ' ',
//       style: { marginBottom: 0 },
//     },
//     itemUpdateConfig: {
//       showCondition: [
//         {
//           fieldKey: 'deliveryTimeType',
//           fieldValue: [2],
//         },
//       ],
//     },
//     renderFormItem: () => <DeliveryTimeInput name="tbDeliveryTime" />,
//   };
// };

/**
 * 获取价格与库存表单项配置列表
 */
export const getPriceAndStockConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗只需要分销商品铺货售价和库存设置
  if (context === 'modal') {
    return [
      getSubStockConfig(),
      // getDeliveryTimeTypeConfig(),
      // getTbDeliveryTimeConfig(),
    ];
  }

  // 详情页展示完整配置
  return [
    getPdgPriceConfConfig(),
    getDgPriceConfConfig(),
    getPriceSettingConfig(),
    getStockValueConfig(),
    getStockCustomCountConfig(),
    getSubStockConfig(),
    getLocationConfConfig(),
    // getDeliveryTimeTypeConfig(),
    // getTbDeliveryTimeConfig(),
  ];
};

// ====================== 物流设置部分 ======================

/**
 * 运费承担表单项配置
 */
export const getFreightPayerConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '运费承担',
      name: 'freightPayer',
      initialValue: 2,
      rules: [{ required: true, message: '请选择运费承担' }],
    },
    fieldProps: {
      options: [
        { label: '卖家承担运费', value: 2 },
        { label: '买家承担运费', value: 1 },
      ],
    },
  };
};

/**
 * 运费规则表单项配置
 */
export const getFreightRuleConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '运费规则',
      name: 'freightRule',
      initialValue: 1,
      rules: [{ required: true, message: '请选择运费规则' }],
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'freightPayer',
          fieldValue: [1],
        },
      ],
    },
    fieldProps: {
      options: [
        { label: '使用运费模板', value: 1 },
        { label: '自定义运费', value: 2 },
      ],
    },
  };
};

/**
 * 运费模板表单项配置
 */
export const getFareTemplatesConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal',
): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '运费模板',
      wrapperCol: context === 'detail' ? { span: 8 } : undefined,
      required: context === 'modal',
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'freightPayer',
          fieldValue: [1],
        },
        {
          fieldKey: 'freightRule',
          fieldValue: [1],
        },
      ],
    },
    renderFormItem: () => (
      <Form.List name="fareTemplates">
        {(fields) => {
          return (
            <TemplateList
              type={context === 'detail' ? 'setting' : 'rollout'}
              fields={fields}
              list={shopList?.list}
              addFreightTemplateUrl={tmallFareTemplateAddUrl}
              reload={reloadShopList}
            />
          );
        }}
      </Form.List>
    ),
  };
};

/**
 * 自定义运费表单项配置
 */
export const getFreightFeeConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: ' ',
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'freightPayer',
          fieldValue: [1],
        },
        {
          fieldKey: 'freightRule',
          fieldValue: [2],
        },
      ],
    },
    renderFormItem: () => (
      <FreightFee type={context === 'modal' ? 'rollout' : 'setting'} />
    ),
  };
};

/**
 * 获取物流设置表单项配置列表
 */
export const getLogisticConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  return [
    getFreightPayerConfig(),
    getFreightRuleConfig(),
    getFareTemplatesConfig(shopList, reloadShopList, context),
    getFreightFeeConfig(context),
  ];
};

// 完整表单配置的方法
export const getTmallFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
) => {
  return {
    basicSettings: getBasicSettingsConfig(context),
    priceAndStock: getPriceAndStockConfig(context),
    logistic: getLogisticConfig(shopList, reloadShopList, context),
    common: getConfigCommon(context),
  };
};
/***弹窗配置 */
export const getTmallModalFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'modal',
) => [
  ...getBasicSettingsConfig(context),
  ...getPriceAndStockConfig(context),
  ...getLogisticConfig(shopList, reloadShopList, context),
];
