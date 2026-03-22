import type { FormItemConfigDTO } from '@slt/base-ui';
import { Flex, Typography, SysTooltip, Form } from '@slt/base-ui';
import { PriceInput } from '../PriceInput';
import { PriceSetting } from '../PriceSetting';
import { StockNumber } from '../StockNumber';
import { pinDuoDuoFareTemplateAddUrl } from '@/components/biz/platformRollout/rolloutSettings/constants';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';

// 拼单价枚举，不需要给后端使用
export const PURCHASE_ORDER_PRICE = -1;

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
      children: '规格名称过长自动截取（22个字）',
    },
  };
};

/**
 * 商品类型表单项配置
 */
export const getGoodsTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '商品类型',
      name: 'goodsType',
      initialValue: 1,
    },
    fieldProps: {
      options: [{ label: '普通商品', value: 1 }],
    },
  };
};

/**
 * 上架方式表单项配置
 */
export const getOnlineTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '上架方式',
      name: 'onlineType',
      initialValue: 2,
    },
    fieldProps: {
      options: [
        { label: '直接上架', value: 1 },
        { label: '保存草稿', value: 2 },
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
    return [getOnlineTypeConfig()];
  }

  // 详情页展示完整配置
  return [
    getTitleCutOffConfig(),
    getSkuNameCutOffConfig(),
    getGoodsTypeConfig(),
    getOnlineTypeConfig(),
  ];
};

// ====================== 价格与库存部分 ======================

/**
 * 平台资料铺货拼单价表单项配置
 */
export const getPdgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '平台资料铺货拼单价',
      tooltip:
        '该设置为维护平台铺货资料时，规格的拼单价根据设置的公式计算价格自动带入，同时也支持在铺货资料中手动修改并保存在铺货资料中',
      name: 'pdgPriceConf',
      labelCol: { span: 2.5 },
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
          { label: '基础分销价', value: 2 },
          { label: '成本价', value: 3 },
        ]}
      />
    ),
  };
};

/**
 * 平台资料铺货单买价表单项配置
 */
export const getSingleBuyPdgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '平台资料铺货单买价',
      labelCol: { span: 2.5 },
      tooltip:
        '该设置为维护平台铺货资料时，规格的单买价根据设置的公式计算价格自动带入，拼多多要求单买价大于拼单价1元',
      name: 'singleBuyPdgPriceConf',
      initialValue: {
        priceType: PURCHASE_ORDER_PRICE, // 拼单价
        priceProportion: 100,
        priceExtraType: 1,
        priceExtraValue: 1,
      },
    },
    renderFormItem: () => (
      <PriceInput
        basicPriceSelectProps={{
          disabled: true,
        }}
        options={[{ label: '拼单价', value: PURCHASE_ORDER_PRICE }]}
      />
    ),
  };
};

/**
 * 分销商品铺货拼单价表单项配置
 */
export const getDgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '分销商品铺货拼单价',
      labelCol: { span: 2.5 },
      tooltip:
        '该设置是在选品市场/分销商品管理中将商品铺货到拼多多平台的拼单价',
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
 * 分销商品铺货单买价表单项配置
 */
export const getSingleBuyDgPriceConfConfig = (): FormItemConfigDTO => {
  return {
    formItemProps: {
      label: '分销商品铺货单买价',
      labelCol: { span: 2.5 },
      tooltip:
        '该设置是在选品市场/分销商品管理中将商品铺货到拼多多平台的单买价，拼多多要求单买价大于拼单价1元，否则会导致铺货失败',
      name: 'singleBuyDgPriceConf',
      initialValue: {
        priceType: PURCHASE_ORDER_PRICE,
        priceProportion: 100,
        priceExtraType: 1,
        priceExtraValue: 1,
      },
    },
    renderFormItem: () => (
      <PriceInput
        basicPriceSelectProps={{
          disabled: true,
        }}
        options={[{ label: '拼单价', value: PURCHASE_ORDER_PRICE }]}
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
 * 获取价格与库存表单项配置列表
 */
export const getPriceAndStockConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 简化版弹窗只需要分销商品铺货拼单价和库存设置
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
    getSingleBuyPdgPriceConfConfig(),
    getDgPriceConfConfig(),
    getSingleBuyDgPriceConfConfig(),
    getPriceSettingConfig(),
    getStockValueConfig(),
    getStockCustomCountConfig(),
  ];
};

// ====================== 服务与履约部分 ======================

/**
 * 是否预售表单项配置
 */
export const getIsPreSaleConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '是否预售',
      name: 'isPreSale',
      initialValue: false,
    },
    fieldProps: {
      options: [{ label: '非预售', value: false }],
    },
  };
};

/**
 * 承诺发货时间表单项配置
 */
export const getDeliveryTimeTypeConfig = (): FormItemConfigDTO => {
  return {
    type: 'radio',
    formItemProps: {
      label: '承诺发货时间',
      name: 'shipmentLimitSecond',
      initialValue: 172800,
      rules: [{ required: true, message: '请选择发货时间' }],
    },
    fieldProps: {
      options: [
        { label: '当日发货', value: 0 },
        { label: '24小时', value: 86400 },
        { label: '48小时', value: 172800 },
      ],
    },
  };
};

/**
 * 获取服务与履约表单项配置列表
 */
export const getServiceConfig = (
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 弹窗和详情页配置相同
  return [getIsPreSaleConfig(), getDeliveryTimeTypeConfig()];
};

// ====================== 运费模板设置部分 ======================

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
              addFreightTemplateUrl={pinDuoDuoFareTemplateAddUrl}
              reload={reloadShopList}
            />
          );
        }}
      </Form.List>
    ),
  };
};

/**
 * 获取运费模板设置表单项配置列表
 */
export const getShippingTemplateConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
): FormItemConfigDTO[] => {
  // 弹窗和详情页配置相同
  return [getFareTemplatesConfig(shopList, reloadShopList, context)];
};

// 完整表单配置的方法
export const getPinduoduoFormConfig = (
  shopList: any,
  reloadShopList: () => void,
  context: 'detail' | 'modal' = 'detail',
) => {
  return {
    basicSettings: getBasicSettingsConfig(context),
    priceAndStock: getPriceAndStockConfig(context),
    service: getServiceConfig(context),
    shippingTemplate: getShippingTemplateConfig(
      shopList,
      reloadShopList,
      context,
    ),
    common: getConfigCommon(context),
  };
};
