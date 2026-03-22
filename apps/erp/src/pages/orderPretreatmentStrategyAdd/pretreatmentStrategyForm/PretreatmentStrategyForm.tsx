import type {
  OrderStrategyFormValues,
  StrategyFormCommonProps,
} from '@/components/biz';
import {
  AddressInputSelectModal,
  OrderStrategyType,
  OrderTagsInputSelectModal,
  StrategyForm,
  StrategyGoodsMatchType,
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
  getStrategyWarehouseConfig,
} from '@/components/biz';
import { useOrderStrategyEnumData } from '@/store/system';
import {
  ConfigForm,
  Flex,
  Form,
  Partition,
  QuestionCircleOutlined,
  Switch,
  SysTooltip,
  msgWarn,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { TransAnomalySelect } from './components/transAnomalySelect/TransAnomalySelect';

const commonRules = () => ({
  validator(_: any, value: string) {
    const result = /，/.test(value);
    return result
      ? Promise.reject(new Error('多个ID请使用英文逗号（,）分隔'))
      : Promise.resolve();
  },
});

export const PretreatmentStrategyForm = (props: StrategyFormCommonProps) => {
  const { type, echoId } = props;
  const isEdit = useMemo(() => type === 'edit', [type]);
  const [form] = Form.useForm<OrderStrategyFormValues>();

  const {
    flagType = [],
    orderSrcChannelEnum = [],
    orderBusinessTypeEnum = [],
  } = useOrderStrategyEnumData() || {};

  const onValidate = useCallback(() => {
    const values = form.getFieldsValue();
    const { preprocessAddTagList, exceptionOption, warehouseId, logisticsId } =
      values;
    if (
      !preprocessAddTagList?.length &&
      !exceptionOption?.length &&
      !warehouseId &&
      !logisticsId
    ) {
      msgWarn('请至少选择一项执行操作');
      return false;
    }
    return true;
  }, [form]);

  const conditionConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyShopConfig(),
      ...getStrategyDistributorConfig({ isMultiple: true }),
      ...getOrderChannelTypeConfig({
        options: orderSrcChannelEnum,
        isMultiple: true,
      }),
      ...getOrderBusinessTypeConfig({
        label: '业务类型',
        options: orderBusinessTypeEnum,
        isMultiple: true,
      }),
      ...getSellerMsgConfig(),
      ...getBuyerRemarkConfig(),
      ...getFlagFormItemConfig({ radioOptions: flagType }),
      ...getStrategyInputNumberRangeConfigs(['goodsTotal', 'paid', 'freight']),
      ...getStrategyCommonConfigs(),
      {
        key: 'shopSpuIds',
        type: 'input',
        formItemProps: {
          label: '店铺商品ID',
          name: 'shopSpuIds',
          rules: [commonRules],
        },
        fieldProps: {
          placeholder: '多个店铺商品ID以英文逗号（,）隔开',
        },
      },
      {
        key: 'shopSkuIds',
        type: 'input',
        formItemProps: {
          label: '店铺规格ID',
          name: 'shopSkuIds',
          rules: [commonRules],
        },
        fieldProps: {
          placeholder: '多个店铺规格ID以英文逗号（,）隔开',
        },
      },
      {
        key: 'provinceList',
        formItemProps: {
          label: '收货省',
          name: 'provinceList',
        },
        renderFormItem: () => <AddressInputSelectModal level={1} />,
      },
      {
        key: 'cityList',
        formItemProps: {
          label: '收货市',
          name: 'cityList',
        },
        renderFormItem: () => <AddressInputSelectModal level={2} />,
      },
      {
        key: 'areaList',
        formItemProps: {
          label: '收货区',
          name: 'areaList',
        },
        renderFormItem: () => <AddressInputSelectModal level={3} />,
      },
      {
        key: 'detailAddress',
        type: 'input',
        formItemProps: {
          label: '详细地址',
          name: 'detailAddress',
          rules: [commonRules],
        },
        fieldProps: {
          placeholder: '多个地址关键字英文逗号（,）隔开',
        },
      },
      {
        key: 'goodsMatchType',
        type: 'checkboxGroup',
        colProps: { span: 17 },
        fieldProps: {
          options: [
            // {
            //   label: '无商品对应关系',
            //   value: StrategyGoodsMatchType['无商品对应关系'],
            // },
            // {
            //   label: '商品信息中不存在',
            //   value: StrategyGoodsMatchType['商品信息中不存在'],
            // },
            // {
            //   label: '未维护店铺规格编码',
            //   value: StrategyGoodsMatchType['未维护店铺规格编码'],
            // },
            {
              label: (
                <SysTooltip title="店铺规格编码和系统规格编码不一致(店铺规格编码和系统规格编码任何一个为空都不会校验)">
                  商品不一致
                </SysTooltip>
              ),
              value: StrategyGoodsMatchType['商品不一致'],
            },
          ],
        },
        formItemProps: {
          label: '商品匹配',
          name: 'goodsMatchType',
          labelCol: { span: 2 },
        },
      },
    ];

    return configs;
  }, [flagType, orderBusinessTypeEnum, orderSrcChannelEnum]);

  const carryOutInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'preprocessAddTagList',
        formItemProps: {
          label: '添加标签',
          name: 'preprocessAddTagList',
        },
        renderFormItem: () => (
          <OrderTagsInputSelectModal
            addBtnText="确定"
            queryTagParams={{ getAll: false }}
          />
        ),
      },
      {
        key: 'exceptionOption',
        formItemProps: {
          label: '转异常',
          name: 'exceptionOption',
        },
        renderFormItem: () => <TransAnomalySelect />,
      },
      ...getStrategyWarehouseConfig({}),
      ...getOrderLogisticsConfig(),
    ];

    return configs;
  }, []);

  return (
    <StrategyForm
      formId="pretreatmentStrategyForm"
      form={form}
      formProps={{ labelCol: { span: 4 } }}
      isEdit={isEdit}
      echoId={echoId}
      strategyType={OrderStrategyType['预处理策略']}
      onValidate={onValidate}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={getStrategyBasicConfigs()} />
        <Flex>
          <Form.Item
            label="叠加计算"
            name="stackingCalculate"
            valuePropName="checked"
            initialValue={false}
            className="w-[14%]"
            labelCol={{ span: 12 }}
            tooltip={{
              title:
                '开启“叠加计算”后，订单执行其他预处理策略后仍可执行当前策略，不勾选则不能再执行当前策略；订单命中多个策略时，标签可以叠加，异常类型根据优先级进行覆盖，仓库和物流公司不可覆盖。',
              icon: <QuestionCircleOutlined />,
            }}
          >
            <Switch />
          </Form.Item>
          <Form.Item
            label="启用状态"
            name="enable"
            className="w-[14%]"
            labelCol={{ span: 12 }}
            valuePropName="checked"
            initialValue
          >
            <Switch />
          </Form.Item>
        </Flex>
      </Partition>
      <Partition title="业务限制条件" className="mt-xs">
        <ConfigForm proportion={3} list={conditionConfigs} />
      </Partition>
      <Partition title="预处理执行" className="mt-xs">
        <ConfigForm proportion={3} list={carryOutInfoConfigs} />
      </Partition>
    </StrategyForm>
  );
};
