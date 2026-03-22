import type {
  OrderStrategyFormValues,
  StrategyFormCommonProps,
} from '@/components/biz';
import {
  ExpressAddressInputSelectModal,
  getBuyerRemarkConfig,
  getFlagFormItemConfig,
  getOrderBusinessTypeConfig,
  getOrderChannelTypeConfig,
  getOrderLogisticsConfig,
  getSellerMsgConfig,
  getStrategyBasicConfigs,
  getStrategyCommonConfigs,
  getStrategyDistributorConfig,
  getStrategyInputNumberRangeConfigs,
  getStrategyShopConfig,
  getStrategySupplierConfig,
  OrderStrategyType,
  StrategyForm,
} from '@/components/biz';
import { useOrderStrategyEnumData } from '@/store/system';
import {
  ConfigForm,
  Form,
  Partition,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { useMemo } from 'react';

export const IntelligentExpressStrategyForm = (
  props: StrategyFormCommonProps,
) => {
  const { type, echoId } = props;
  const isEdit = useMemo(() => type === 'edit', [type]);
  const [form] = Form.useForm<OrderStrategyFormValues>();

  const {
    flagType = [],
    orderSrcChannelEnum = [],
    orderBusinessTypeEnum = [],
  } = useOrderStrategyEnumData() || {};

  const baseInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyBasicConfigs(),
      ...getOrderLogisticsConfig(true),
    ];
    return configs;
  }, []);

  const baseInfoSwitchConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'lowPricePriority',
        type: 'switch',
        colProps: { span: 3 },
        formItemProps: {
          label: '运费低价优先',
          name: 'lowPricePriority',
          labelCol: { span: 14 },
          initialValue: false,
          valuePropName: 'checked',
        },
      },
      {
        key: 'enable',
        type: 'switch',
        colProps: { span: 3 },
        formItemProps: {
          label: '启用状态',
          name: 'enable',
          labelCol: { span: 10 },
          initialValue: true,
          valuePropName: 'checked',
        },
      },
    ];
    return configs;
  }, []);

  const conditionConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyShopConfig(),
      {
        key: 'warehouseIdList',
        type: 'warehouseSelect',
        fieldProps: {
          placeholder: '请选择',
          mode: 'multiple',
          fieldNames: { label: 'label', value: 'value' },
          params: {
            enable: true,
            permission: false,
          },
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      ...getStrategySupplierConfig({ isMultiple: true }),
      ...getStrategyDistributorConfig({ isMultiple: true }),
      ...getOrderChannelTypeConfig({
        options: orderSrcChannelEnum,
        isMultiple: true,
      }),
      ...getOrderBusinessTypeConfig({
        options: orderBusinessTypeEnum,
        isMultiple: true,
      }),
      ...getSellerMsgConfig(),
      ...getBuyerRemarkConfig(),
      ...getFlagFormItemConfig({ radioOptions: flagType }),
      ...getStrategyInputNumberRangeConfigs(['goodsTotal', 'paid']),
      ...getStrategyCommonConfigs(),
      {
        key: 'reachableAreaList',
        formItemProps: {
          label: '快递可到地',
          name: 'reachableAreaList',
        },
        renderFormItem: () => (
          <ExpressAddressInputSelectModal
            inputProps={{ placeholder: '请选择' }}
          />
        ),
      },
      {
        key: 'disabledAddress',
        type: 'textarea',
        fieldProps: {
          placeholder:
            '收件人完整地址中包含禁发地址关键词时，将不会分配当前快递，多个关键词以英文逗号(,)隔开',
        },
        formItemProps: {
          label: '禁发地址关键字',
          name: 'disabledAddress',
          labelCol: { span: 5 },
        },
      },
    ];

    return configs;
  }, [flagType, orderBusinessTypeEnum, orderSrcChannelEnum]);

  return (
    <StrategyForm
      formId="intelligentExpressStrategyForm"
      form={form}
      formProps={{ labelCol: { span: 4 } }}
      isEdit={isEdit}
      echoId={echoId}
      strategyType={OrderStrategyType['智能快递策略']}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
        <ConfigForm list={baseInfoSwitchConfigs} />
      </Partition>
      <Partition title="业务限制条件" className="mt-xs">
        <ConfigForm proportion={3} list={conditionConfigs} />
      </Partition>
    </StrategyForm>
  );
};
