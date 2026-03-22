import type { FormItemConfigDTO } from '@slt/base-ui';
import { Flex, Typography, SysTooltip, Form } from '@slt/base-ui';
import { PriceInput } from '../PriceInput';
import { PriceSetting } from '../PriceSetting';
import { StockNumber } from '../StockNumber';
import { youZanFareTemplateAddUrl } from '@/components/biz/platformRollout/rolloutSettings/constants';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

// 获取基础配置项共享数据
export const getConfigCommon = (context: 'detail' | 'modal' = 'detail') => {
  const LABEL_WIDTH = context === 'detail' ? 120 : 90;

  return {
    labelWidth: LABEL_WIDTH,
    proportion: 1,
  };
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

const getSkuNameCutOffConfig = (): FormItemConfigDTO => {
  return {
    type: 'checkbox',
    formItemProps: {
      label: '规格名称',
      name: 'skuNameCutOff',
      valuePropName: 'checked',
    },
    fieldProps: {
      children: '规格名称过长自动截取（40个字）',
    },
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
        '（此值应用于商品铺货时，对商品各SKU的库存初始化值，最大值为9999999）',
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
        initialValue={9999999}
        min={0}
        max={9999999}
        name="stockCustomCount"
        required
      />
    ),
  };
};

/**
 * 库存扣减方式表单项配置
 */
export const getStockDeductionTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '库存扣减方式',
      name: 'stockDeductMode',
      initialValue: 1,
    },
    fieldProps: {
      options: [
        { label: '拍下减库存', value: 0 },
        { label: '付款减库存', value: 1 },
      ],
    },
  };
};

/**
 * 获取价格与库存表单项配置列表
 */
export const getPriceAndStockConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  if (context === 'modal') {
    return [getStockDeductionTypeConfig()];
  }

  // 详情页展示完整配置
  return [
    getPdgPriceConfConfig(),
    getDgPriceConfConfig(),
    getSkuNameCutOffConfig(),
    getPriceSettingConfig(),
    getStockValueConfig(),
    getStockCustomCountConfig(),
    getStockDeductionTypeConfig(),
  ];
};

// ====================== 物流信息部分 ======================

/**
 * 配送方式表单项配置
 */
export const getDeliveryTypesConfig = (): FormItemConfigDTO => {
  return {
    type: 'checkboxGroup',
    formItemProps: {
      label: '配送方式',
      name: 'deliverySetting',
      rules: [
        {
          required: true,
          message: '至少选择一种配送方式',
          type: 'array',
          min: 1,
        },
      ],
      initialValue: ['express'],
    },
    fieldProps: {
      options: [
        { label: '快递发货', value: 'express' },
        { label: '同城配送', value: 'cityDelivery' },
        { label: '到店自提', value: 'selfPick' },
      ],
    },
  };
};

/**
 * 快递运费表单项配置
 */
export const getExpressTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '快递运费',
      name: 'expressDeliveryType',
      initialValue: 1,
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'deliverySetting',
          fieldValue: ['express'],
        },
      ],
    },
    fieldProps: {
      options: [
        { label: '统一邮费', value: 1 },
        { label: '运费模板', value: 2 },
      ],
    },
  };
};

/**
 * 运费金额表单项配置
 */
export const getExpressPriceConfig = (): FormItemConfigDTO => {
  return {
    type: 'inputNumber',
    formItemProps: {
      label: '运费金额',
      name: 'postage',
      rules: [{ required: true, message: '运费金额必填' }],
      initialValue: 0,
    },
    fieldProps: {
      min: 0,
      max: 10000,
      step: 0.01,
      style: {
        width: 200,
      },
      addonAfter: '元',
    },
    itemUpdateConfig: {
      showCondition: [
        {
          fieldKey: 'deliverySetting',
          fieldValue: ['express'],
        },
        {
          fieldKey: 'expressDeliveryType',
          fieldValue: [1],
        },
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
          fieldKey: 'deliverySetting',
          fieldValue: ['express'],
        },
        {
          fieldKey: 'expressDeliveryType',
          fieldValue: [2],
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
              addFreightTemplateUrl={youZanFareTemplateAddUrl}
              reload={reloadShopList}
            />
          );
        }}
      </Form.List>
    ),
  };
};

/**
 * 获取物流信息表单项配置列表
 */
export const getLogisticsConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 弹窗版本简化配置
  if (context === 'modal') {
    return [
      getDeliveryTypesConfig(),
      getExpressTypeConfig(),
      getExpressPriceConfig(),
      getFareTemplatesConfig(shopList, reloadShopList, context),
    ];
  }

  // 详情页展示完整配置
  return [
    getDeliveryTypesConfig(),
    getExpressTypeConfig(),
    getExpressPriceConfig(),
    getFareTemplatesConfig(shopList, reloadShopList, context),
  ];
};

// ====================== 高级设置部分 ======================

/**
 * 售后服务表单项配置
 */
export const getAfterSaleServiceConfig = (): FormItemConfigDTO => {
  return {
    type: 'checkboxGroup',
    key: 'afterSaleService',
    formItemProps: {
      label: '售后服务',
      name: 'afterSaleService',
      initialValue: [],
    },
    fieldProps: {
      options: [
        {
          label: '支持买家申请换货',
          value: 'isSupportBarter',
        },
        { label: '7天无理由退货', value: 'supportUnconditionalReturn' },
      ],
    },
  };
};

/**
 * 开售时间表单项配置
 */
export const getSaleTimeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '开售时间',
      name: 'isDisplay',
      initialValue: 0,
    },
    fieldProps: {
      options: [
        { label: '立即开售', value: 1 },
        { label: '放入仓库', value: 0 },
        { label: '定时开售', value: 2 },
      ],
    },
  };
};
/**
 * 定时开售时间表单项配置
 * saleTimeType选择定时开售时，展示定时开售时间表单项
 */
export const getSaleDateTimeConfig = (): FormItemConfigDTO => {
  return {
    type: 'datePicker',
    formItemProps: {
      label: '开售时间',
      name: 'autoListingTime',
      initialValue: null,
      rules: [
        { required: true, message: '开售时间必填' },
        {
          validator(_, value) {
            if (!value) {
              return Promise.resolve();
            }

            if (dayjs(value).isBefore(dayjs())) {
              return Promise.reject(new Error('开售时间不能小于当前时间'));
            }

            return Promise.resolve();
          },
        },
      ],
    },
    itemUpdateConfig: {
      showCondition: [{ fieldKey: 'isDisplay', fieldValue: [2] }],
    },
    fieldProps: {
      style: {
        width: 200,
      },
      showTime: true,
    },
  };
};
/**
 * 获取高级设置表单项配置列表
 */
export const getAdvancedSettingsConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗只需开售时间
  if (context === 'modal') {
    return [
      getSaleTimeConfig(),
      getSaleDateTimeConfig(),
      getAfterSaleServiceConfig(),
    ];
  }

  // 详情页展示完整配置
  return [getAfterSaleServiceConfig(), getSaleTimeConfig()];
};

// 完整表单配置的方法
export const getYouZanFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
) => {
  return {
    priceAndStock: getPriceAndStockConfig(context),
    logistics: getLogisticsConfig(shopList, reloadShopList, context),
    advancedSettings: getAdvancedSettingsConfig(context),
    common: getConfigCommon(context),
  };
};
export const getYouZanModalFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'modal',
) => [
  ...getAdvancedSettingsConfig(context),
  ...getPriceAndStockConfig(context),
  ...getLogisticsConfig(shopList, reloadShopList, context),
];

/**
 * 格式化有赞配送设置
 */
export const formatYouZanDeliverySettingSubmit = (values: string[]) => {
  const deliverySetting: Record<string, boolean> = {
    express: values.includes('express'),
    cityDelivery: values.includes('cityDelivery'),
    selfPick: values.includes('selfPick'),
  };

  return { deliverySetting };
};

/**
 * 格式化有赞配送设置初始值
 */
export const formatYouZanDeliverySettingInitValue = (
  deliverySetting: Record<string, boolean>,
) => {
  const values = Object.entries(deliverySetting)
    .filter(([_, value]) => value)
    .map(([key]) => key);

  return { deliverySetting: values };
};

/**
 * 格式化有赞售后服务设置
 */
export const formatYouZanAfterSaleServiceSubmit = (values: string[]) => {
  return {
    isSupportBarter: values.includes('isSupportBarter') ? 1 : 0,
    supportUnconditionalReturn: values.includes('supportUnconditionalReturn'),
  };
};

/**
 * 格式化有赞售后服务设置初始值
 */
export const formatYouZanAfterSaleServiceInitValue = (
  isSupportBarter?: boolean,
  supportUnconditionalReturn?: boolean,
) => {
  const afterSaleService: string[] = [];

  if (isSupportBarter) {
    afterSaleService.push('isSupportBarter');
  }

  if (supportUnconditionalReturn) {
    afterSaleService.push('supportUnconditionalReturn');
  }

  return {
    afterSaleService,
  };
};

/**
 * @description 在设置页面中，定时开售为一个选项；在铺货弹窗中则需要选择时间。特殊兼容
 * isDisplay 2 为铺货资料到铺货传递定时开售使用，实际上铺货不会存在2
 */
export const formatYouZanAutoListingTimeSubmit = (
  type: 'setting' | 'rollout',
  isDisplay: number,
  autoListingTime?: Dayjs,
) => {
  if (type === 'setting') {
    // 设置
    return {
      isDisplay,
    };
  } else {
    // 铺货
    return {
      isDisplay: isDisplay === 0 ? 0 : 1,
      autoListingTime: isDisplay === 2 ? autoListingTime?.valueOf() : 0,
    };
  }
};
