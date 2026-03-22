import {
  FlagCheckboxGroup,
  GoodsSkuDistributionType,
  GoodsTagsInputSelectModal,
  ShopType,
} from '@/components/biz';
import { inputNumberProps, type FormItemConfigDTO } from '@slt/base-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  tmsUserLogisticsSelectList,
  type OrderStrategyOption,
} from '@slt/services';
import { maxInputDecimal } from '@slt/utils';
import { CodesInputSelectModal } from './components/codesInputSelectModal/CodesInputSelectModal';

const commonRules = () => ({
  validator(_: any, value: { code: string }[]) {
    const result = value?.find((item) => /，/.test(item.code));
    return result
      ? Promise.reject(new Error('多个编码请使用英文逗号（,）分隔'))
      : Promise.resolve();
  },
});

export enum OrderStrategyType {
  '分销判断策略' = 1,
  '预处理策略' = 2,
  '赠品策略' = 3,
  '智能分仓策略' = 4,
  '智能快递策略' = 5,
  '合并规则' = 6,
  '拆单策略' = 7,
  '智能审核策略' = 8,
}

/** 预处理策略-商品匹配 */
export enum StrategyGoodsMatchType {
  '无商品对应关系' = 'noGoodsMapping',
  '商品信息中不存在' = 'existSkuNo',
  '未维护店铺规格编码' = 'supportShopSkuNo',
  '商品不一致' = 'goodsNotFit',
}

export enum IntelligenceWarehouseType {
  '普通智能分仓' = 1,
  '按库存分配' = 2,
}

export const IntelligenceWarehouseTypeEnable = {
  [IntelligenceWarehouseType['普通智能分仓']]: false,
  [IntelligenceWarehouseType['按库存分配']]: true,
};

export const STRATEGY_MAX_NUM = 99999999;

export const STRATEGY_MAX_WEIGHT = 99999999.9999;

export const getFlagFormItemConfig = ({
  radioOptions,
}: {
  radioOptions: OrderStrategyOption[];
}): FormItemConfigDTO[] => {
  return [
    {
      key: 'includeFlagList',
      colProps: { span: 17 },
      formItemProps: {
        label: '包含旗帜',
        name: 'includeFlagList',
        labelCol: { span: 2 },
      },
      renderFormItem: () => <FlagCheckboxGroup options={radioOptions} />,
    },
  ];
};

export const getStrategyBasicConfigs = (filterKeys?: string[]) => {
  const configs: FormItemConfigDTO[] = [
    {
      key: 'strategyName',
      type: 'input',
      fieldProps: {
        maxLength: 200,
        placeholder: '请输入',
      },
      formItemProps: {
        label: '策略名称',
        name: 'strategyName',
        rules: [{ required: true, message: '请输入策略名称' }],
      },
    },
    {
      key: 'validateTime',
      type: 'lifespanRangePicker',
      fieldProps: {
        needMinDate: true,
        fieldNames: {
          start: 'startEffectiveTime',
          end: 'endEffectiveTime',
          longValid: 'permanentValidity',
        },
      },
      formItemProps: {
        label: '生效时间',
        name: 'validateTime',
        rules: [{ required: true, message: '请选择生效时间' }],
      },
    },
    {
      key: 'strategyOrder',
      type: 'inputNumberInt',
      fieldProps: {
        max: 99,
        min: 1,
        ...inputNumberProps.int,
        placeholder: '请输入数字',
      },
      formItemProps: {
        label: '优先级',
        name: 'strategyOrder',
        initialValue: 99,
        rules: [{ required: true, message: '请输入优先级' }],
      },
    },
  ];
  return configs.filter((item) => !filterKeys?.includes(item.key || ''));
};

export const getStrategyCommonConfigs = (filterKeys?: string[]) => {
  const configs: FormItemConfigDTO[] = [
    {
      key: 'spuIncludeList',
      formItemProps: {
        label: '包含商品编码',
        name: 'spuIncludeList',
        rules: [commonRules],
      },
      renderFormItem: () => (
        <CodesInputSelectModal
          codeField="goodsNo"
          codeKey="id"
          extraField="goodsId"
          disabled
          inputProps={{
            placeholder: '请选择商品编码，多个商品编码以英文逗号（,）隔开',
          }}
          distributionTypes={[
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.分销,
            GoodsSkuDistributionType.组合,
            GoodsSkuDistributionType.分销组合,
          ]}
          clearSelectedRowsWhenPageSizeChange={false}
        />
      ),
    },
    {
      key: 'skuIncludeList',
      formItemProps: {
        label: '包含规格编码',
        name: 'skuIncludeList',
        rules: [commonRules],
      },
      renderFormItem: () => (
        <CodesInputSelectModal
          codeField="goodsSkuNo"
          codeKey="id"
          disabled
          inputProps={{
            placeholder: '请选择规格编码，多个规格编码以英文逗号(,)隔开',
          }}
          distributionTypes={[
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.分销,
            GoodsSkuDistributionType.组合,
            GoodsSkuDistributionType.分销组合,
          ]}
          clearSelectedRowsWhenPageSizeChange={false}
        />
      ),
    },
    {
      key: 'spuTagIncludeList',
      formItemProps: {
        label: '包含商品标签',
        name: 'spuTagIncludeList',
      },
      renderFormItem: () => (
        <GoodsTagsInputSelectModal inputProps={{ placeholder: '请选择' }} />
      ),
    },
    {
      key: 'spuTagExcludeList',
      formItemProps: {
        label: '排除商品标签',
        name: 'spuTagExcludeList',
      },
      renderFormItem: () => (
        <GoodsTagsInputSelectModal inputProps={{ placeholder: '请选择' }} />
      ),
    },
  ];
  return configs.filter((item) => !filterKeys?.includes(item.key || ''));
};

export const getStrategyInputNumberRangeConfigs = (filterKeys?: string[]) => {
  const configs: FormItemConfigDTO[] = [
    {
      key: 'weight',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minWeight',
          end: 'maxWeight',
        },
        min: 0,
        max: STRATEGY_MAX_WEIGHT,
        ...inputNumberProps.fourDecimalsWeight,
      },
      formItemProps: {
        label: '订单重量',
        name: 'weight',
      },
    },
    {
      key: 'goodsNumbers',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minGoodsNumbers',
          end: 'maxGoodsNumbers',
        },
        min: 0,
        max: STRATEGY_MAX_NUM,
        ...inputNumberProps.int,
      },
      formItemProps: {
        label: '商品件数',
        name: 'goodsNumbers',
      },
    },
    {
      key: 'goodsTotal',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minGoodsTotal',
          end: 'maxGoodsTotal',
        },
        min: 0,
        max: STRATEGY_MAX_NUM,
        ...inputNumberProps.int,
      },
      formItemProps: {
        label: '商品种类',
        name: 'goodsTotal',
      },
    },
    {
      key: 'paid',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minPaid',
          end: 'maxPaid',
        },
        min: 0,
        max: maxInputDecimal,
        ...inputNumberProps.price,
      },
      formItemProps: {
        label: '买家实付',
        name: 'paid',
      },
    },
    {
      key: 'sellerRealIncome',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minSellerRealIncome',
          end: 'maxSellerRealIncome',
        },
        min: 0,
        max: maxInputDecimal,
        ...inputNumberProps.price,
      },
      formItemProps: {
        label: '商家实收',
        name: 'sellerRealIncome',
      },
    },
    {
      key: 'freight',
      type: 'rangeInputNumber',
      fieldProps: {
        fieldNames: {
          start: 'minFee',
          end: 'maxFee',
        },
        min: 0,
        max: maxInputDecimal,
        ...inputNumberProps.price,
      },
      formItemProps: {
        label: '运费收入',
        name: 'freight',
      },
    },
  ];
  return configs.filter((item) => !filterKeys?.includes(item.key || ''));
};

export const getStrategyShopConfig = (label = '店铺'): FormItemConfigDTO[] => {
  return [
    {
      key: 'shopIds',
      type: 'shopSelect',
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择',
        params: {
          enable: true,
          typeList: [ShopType.OnlineShop, ShopType.OfflineShop, 4],
          permission: false,
        },
      },
      formItemProps: {
        label,
        name: 'shopIds',
      },
    },
  ];
};

export const getStrategyDistributorConfig = ({
  label = '分销商',
  isMultiple = false,
}: {
  label?: string;
  isMultiple?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: isMultiple ? 'distributorIdList' : 'strategyDistributorId',
      type: 'clientSelect',
      fieldProps: {
        placeholder: '请选择',
        mode: isMultiple ? 'multiple' : undefined,
        params: {
          enable: true,
          merchantCustomerTypeList: [3], //客户类型为“分销”的客户
          permission: false,
        },
        request: basicDistributorMerchantSelectInput,
      },
      formItemProps: {
        label,
        name: isMultiple ? 'distributorIdList' : 'strategyDistributorId',
      },
    },
  ];
};

/**供应商 */
export const getStrategySupplierConfig = ({
  label = '供应商',
  isMultiple = false,
}: {
  label?: string;
  isMultiple?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: 'supplierIdList',
      type: 'supplierSelect',
      fieldProps: {
        placeholder: '请选择',
        mode: isMultiple ? 'multiple' : undefined,
        params: {
          enable: true,
          cooperationStatus: 4, // 已合作的供应商
          permission: false,
        },
        request: basicSupplierMerchantSelectInput,
      },
      formItemProps: {
        label,
        name: 'supplierIdList',
      },
    },
  ];
};

export const getStrategyWarehouseConfig = ({
  name = 'warehouseId',
  label = '指定仓库',
  required = false,
  isMultiple = false,
  labelInValue = false,
}: {
  name?: string;
  label?: string;
  required?: boolean;
  isMultiple?: boolean;
  labelInValue?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: name,
      type: 'warehouseSelect',
      fieldProps: {
        placeholder: '请选择',
        params: { enable: true, permission: false },
        fieldNames: { label: 'label', value: 'value' },
        mode: isMultiple ? 'multiple' : undefined,
        labelInValue,
      },
      formItemProps: {
        label,
        name,
        rules: [{ required, message: '请选择' }],
      },
    },
  ];
};

/** 订单来源 */
export const getOrderChannelTypeConfig = ({
  label = '订单来源',
  options,
  isMultiple = false,
}: {
  label?: string;
  options: OrderStrategyOption[];
  isMultiple?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: isMultiple ? 'srcChannelTypeList' : 'srcChannelType',
      type: 'select',
      fieldProps: {
        options,
        allowClear: true,
        placeholder: '请选择',
        mode: isMultiple ? 'multiple' : undefined,
        fieldNames: { label: 'value', value: 'key' },
      },
      formItemProps: {
        label,
        name: isMultiple ? 'srcChannelTypeList' : 'srcChannelType',
      },
    },
  ];
};

/** 订单类型/业务类型 */
export const getOrderBusinessTypeConfig = ({
  label = '订单类型',
  options,
  isMultiple = false,
}: {
  label?: string;
  options: OrderStrategyOption[];
  isMultiple?: boolean;
}): FormItemConfigDTO[] => {
  return [
    {
      key: isMultiple ? 'businessTypeList' : 'businessType',
      type: 'select',
      fieldProps: {
        options,
        allowClear: true,
        placeholder: '请选择',
        mode: isMultiple ? 'multiple' : undefined,
        fieldNames: { label: 'value', value: 'key' },
      },
      formItemProps: {
        label,
        name: isMultiple ? 'businessTypeList' : 'businessType',
      },
    },
  ];
};

/** 卖家备注 */
export const getSellerMsgConfig = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'sellerNoteKeywords',
      type: 'input',
      fieldProps: {
        placeholder: '多个关键词以英文逗号(,)隔开',
      },
      formItemProps: {
        label: '备注包含',
        name: 'sellerNoteKeywords',
      },
    },
  ];
};

/** 买家留言 */
export const getBuyerRemarkConfig = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'buyerRemarkKeywords',
      type: 'input',
      fieldProps: {
        placeholder: '多个关键词以英文逗号(,)隔开',
      },
      formItemProps: {
        label: '留言包含',
        name: 'buyerRemarkKeywords',
      },
    },
  ];
};

/** 指定物流 */
export const getOrderLogisticsConfig = (
  required?: boolean,
): FormItemConfigDTO[] => {
  return [
    {
      key: 'logisticsId',
      type: 'logisticsCompanySelect',
      fieldProps: {
        placeholder: '请选择',
        request: tmsUserLogisticsSelectList,
      },
      formItemProps: {
        label: '指定物流',
        name: 'logisticsId',
        rules: [{ required, message: '请选择指定物流' }],
      },
    },
  ];
};
