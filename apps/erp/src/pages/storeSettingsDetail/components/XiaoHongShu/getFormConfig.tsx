import type { FormItemConfigDTO } from '@slt/base-ui';
import { Flex, Typography, SysTooltip, Form } from '@slt/base-ui';
import { PriceInput } from '../PriceInput';
import { PriceSetting } from '../PriceSetting';
import { StockNumber } from '../StockNumber';
import { LogisticsTemplate } from '../logisticsTemplate/LogisticsTemplate';
import {
  xiaoHongShuFareTemplateAddUrl,
  xiaoHongShuLogisticsPlanAddUrl,
} from '@/components/biz/platformRollout/rolloutSettings/constants';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';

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
      children: '商品标题过长自动截取（30个汉字/60个字符）',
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
      children: '规格名称过长自动截取（30个汉字/60个字符）',
    },
  };
};

/**
 * 获取基础设置表单项配置列表
 */
export const getBasicSettingsConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗可能不需要标题设置
  if (context === 'modal') {
    return [];
  }

  // 详情页展示完整配置
  return [getTitleCutOffConfig(), getSkuNameCutOffConfig()];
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
        '（此值应用于商品铺货时，对商品各SKU的库存初始化值，最大值为100000）',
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
        initialValue={100000}
        min={0}
        max={100000}
        name="stockCustomCount"
        required
      />
    ),
  };
};

/**
 * 获取价格与库存表单项配置列表
 */
export const getPriceAndStockConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗只需要分销商品铺货售价和库存设置
  if (context === 'modal') {
    return [
      getDgPriceConfConfig(),
      getStockValueConfig(),
      getStockCustomCountConfig(),
    ];
  }

  // 详情页展示完整配置
  return [
    getPdgPriceConfConfig(),
    getDgPriceConfConfig(),
    getPriceSettingConfig(),
    getStockValueConfig(),
    getStockCustomCountConfig(),
  ];
};

// ====================== 服务履约部分 ======================

/**
 * 发货模式表单项配置
 */
export const getDeliveryModeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '发货模式',
      name: 'deliveryMode',
      initialValue: 1,
    },
    fieldProps: {
      options: [{ label: '现货模式', value: 1 }],
    },
  };
};

/**
 * 发货时间表单项配置
 */
export const getDeliveryTimeTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '发货时间',
      name: 'deliveryTime',
      extra: (
        <>
          请在合同约定时间内完成发货，否则可能引起投诉与退款
          <Typography.Link
            href="https://school.xiaohongshu.com/rule/detail/5d6934fd0000000000000000/630dac74b48658001ad0dc18?jumpFrom=ark"
            target="_blank"
          >
            详情
          </Typography.Link>
        </>
      ),
      initialValue: 48,
      rules: [{ required: true, message: '请选择发货时间' }],
    },
    fieldProps: {
      options: [
        { label: '当天发货', value: 0 },
        { label: '24小时发货', value: 24 },
        { label: '48小时发货', value: 48 },
      ],
    },
  };
};

/**
 * 获取服务履约表单项配置列表
 */
export const getServiceFulfillmentConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗和详情页都需要发货时间
  return [getDeliveryTimeTypeConfig()];
};

// ====================== 物流和运费模板设置部分 ======================

/**
 * 物流模板表单项配置
 */
export const getLogisticsTemplatesConfig = (
  shopList: any,
  context: 'detail' | 'modal',
): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '物流模板',
      wrapperCol: context === 'detail' ? { span: 8 } : undefined,
      required: context === 'modal',
    },
    renderFormItem: () => (
      <Form.List name="logisticPlans">
        {(fields) => {
          return (
            <LogisticsTemplate
              type={context === 'detail' ? 'setting' : 'rollout'}
              fields={fields}
              list={shopList?.list}
              addTemplateUrl={xiaoHongShuLogisticsPlanAddUrl}
            />
          );
        }}
      </Form.List>
    ),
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
    renderFormItem: () => (
      <Form.List name="fareTemplates">
        {(fields) => {
          return (
            <TemplateList
              type={context === 'detail' ? 'setting' : 'rollout'}
              fields={fields}
              list={shopList?.list}
              addFreightTemplateUrl={xiaoHongShuFareTemplateAddUrl}
              reload={reloadShopList}
            />
          );
        }}
      </Form.List>
    ),
  };
};

/**
 * 获取物流和运费模板设置表单项配置列表
 */
export const getLogisticsAndFareTemplateConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 弹窗和详情页都需要物流和运费模板
  return [
    getLogisticsTemplatesConfig(shopList, context),
    getFareTemplatesConfig(shopList, reloadShopList, context),
  ];
};

// 完整表单配置的方法
export const getXiaoHongShuFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
) => {
  return {
    basicSettings: getBasicSettingsConfig(context),
    priceAndStock: getPriceAndStockConfig(context),
    serviceFulfillment: getServiceFulfillmentConfig(context),
    logisticsAndFareTemplate: getLogisticsAndFareTemplateConfig(
      shopList,
      reloadShopList,
      context,
    ),
    common: getConfigCommon(context),
  };
};
