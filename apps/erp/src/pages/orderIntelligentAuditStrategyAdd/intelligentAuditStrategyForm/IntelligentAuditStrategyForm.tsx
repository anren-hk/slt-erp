import type {
  OrderStrategyFormValues,
  StrategyFormCommonProps,
} from '@/components/biz';
import {
  CodesInputSelectModal,
  FlagCheckboxGroup,
  getFlagFormItemConfig,
  getOrderBusinessTypeConfig,
  getOrderChannelTypeConfig,
  getStrategyBasicConfigs,
  getStrategyDistributorConfig,
  getStrategyInputNumberRangeConfigs,
  getStrategyShopConfig,
  getStrategySupplierConfig,
  GoodsSkuDistributionType,
  OrderStrategyType,
  OrderTagsInputSelectModal,
  StrategyForm,
} from '@/components/biz';
import { useOrderStrategyEnumData } from '@/store/system';
import {
  ConfigForm,
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  Partition,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { useMemo } from 'react';

const distributionTypes = [
  GoodsSkuDistributionType.商品,
  GoodsSkuDistributionType.分销,
  GoodsSkuDistributionType.组合,
  GoodsSkuDistributionType.分销组合,
];

const commonRules = () => ({
  validator(_: any, value: { code: string }[]) {
    const result = value?.find((item) => /，/.test(item.code));
    return result
      ? Promise.reject(new Error('多个编码请使用英文逗号（,）分隔'))
      : Promise.resolve();
  },
});

enum LeaveMsgType {
  /** 无备注 */
  NoMsg = 1,
  /** 有备注 */
  HasMsg = 2,
  /** 不限制 */
  ALL = 3,
}

export const IntelligentAuditStrategyForm = (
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
      {
        key: 'enable',
        type: 'switch',
        formItemProps: {
          label: '启用状态',
          name: 'enable',
          rules: [{ required: true, message: '请选择' }],
          initialValue: true,
          valuePropName: 'checked',
        },
      },
    ];
    return configs;
  }, []);

  const conditionSelectConfigs = useMemo(() => {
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
            permission: false,
            enable: true,
          },
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      ...getOrderChannelTypeConfig({
        options: orderSrcChannelEnum,
        isMultiple: true,
      }),
      ...getOrderBusinessTypeConfig({
        label: '业务类型',
        options: orderBusinessTypeEnum,
        isMultiple: true,
      }),
      ...getStrategySupplierConfig({ isMultiple: true }),
      ...getStrategyDistributorConfig({ isMultiple: true }),
    ];
    return configs;
  }, [orderSrcChannelEnum, orderBusinessTypeEnum]);

  const sellerRemarkConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'noteType',
        type: 'select',
        fieldProps: {
          options: [
            { label: '不限制', value: LeaveMsgType.ALL },
            { label: '无备注', value: LeaveMsgType.NoMsg },
            { label: '有备注', value: LeaveMsgType.HasMsg },
          ],
        },
        formItemProps: {
          label: '卖家备注',
          name: 'noteType',
          initialValue: LeaveMsgType.ALL,
        },
      },
      {
        key: 'sellerNoteKeywords',
        type: 'input',
        fieldProps: { placeholder: '多个关键词以英文逗号(,)隔开' },
        formItemProps: {
          label: '备注包含',
          name: 'sellerNoteKeywords',
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'noteType',
          showCondition: [
            { fieldKey: 'noteType', fieldValue: [LeaveMsgType.HasMsg] },
          ],
        },
      },
    ];
    return configs;
  }, []);

  const buyerRemarkConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'remarkType',
        type: 'select',
        fieldProps: {
          options: [
            { label: '不限制', value: LeaveMsgType.ALL },
            { label: '无留言', value: LeaveMsgType.NoMsg },
            { label: '有留言', value: LeaveMsgType.HasMsg },
          ],
        },
        formItemProps: {
          label: '买家留言',
          name: 'remarkType',
          initialValue: LeaveMsgType.ALL,
        },
      },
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
        itemUpdateConfig: {
          shouldUpdateKey: 'remarkType',
          showCondition: [
            { fieldKey: 'remarkType', fieldValue: [LeaveMsgType.HasMsg] },
          ],
        },
      },
    ];
    return configs;
  }, []);

  const conditionOtherConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getFlagFormItemConfig({ radioOptions: flagType }),
      {
        key: 'excludeFlagList',
        colProps: { span: 17 },
        formItemProps: {
          label: '排除旗帜',
          name: 'excludeFlagList',
          labelCol: { span: 2 },
        },
        renderFormItem: () => <FlagCheckboxGroup options={flagType} />,
      },
      ...getStrategyInputNumberRangeConfigs(['goodsTotal', 'paid', 'freight']),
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
            distributionTypes={distributionTypes}
            clearSelectedRowsWhenPageSizeChange={false}
          />
        ),
      },
      {
        key: 'skuExcludeList',
        formItemProps: {
          label: '排除规格编码',
          name: 'skuExcludeList',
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
            distributionTypes={distributionTypes}
            clearSelectedRowsWhenPageSizeChange={false}
          />
        ),
      },
      {
        key: 'tagIncludeList',
        formItemProps: {
          label: '包含订单标签',
          name: 'tagIncludeList',
        },
        renderFormItem: () => <OrderTagsInputSelectModal addBtnText="确定" />,
      },
      {
        key: 'tagExcludeList',
        formItemProps: {
          label: '排除订单标签',
          name: 'tagExcludeList',
        },
        renderFormItem: () => <OrderTagsInputSelectModal addBtnText="确定" />,
      },
      {
        key: 'withInMinutesByPay',
        formItemProps: {},
        renderFormItem: () => (
          <Flex align="center" className="mb-xs">
            <Form.Item
              label="付款后"
              name="withInMinutesByPay"
              className="mb-0"
              rules={[{ required: true, message: '请输入' }]}
              initialValue={15}
            >
              <InputNumber
                min={0}
                placeholder="请输入"
                {...inputNumberProps.int}
              />
            </Form.Item>
            <span className="ml-sm">
              分钟以内，订单不参与智能审核
              <span className="text-success">
                （延时审核，减少发货中订单退款拉回影响作业）
              </span>
            </span>
          </Flex>
        ),
      },
    ];

    return configs;
  }, [flagType]);

  return (
    <StrategyForm
      formId="orderSplitStrategyForm"
      form={form}
      isEdit={isEdit}
      echoId={echoId}
      formProps={{ labelCol: { span: 4 } }}
      strategyType={OrderStrategyType['智能审核策略']}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
      </Partition>
      <Partition title="业务限制条件" className="mt-xs flex-1">
        <ConfigForm proportion={3} list={conditionSelectConfigs} />
        <ConfigForm proportion={3} list={sellerRemarkConfigs} />
        <ConfigForm proportion={3} list={buyerRemarkConfigs} />
        <ConfigForm proportion={3} list={conditionOtherConfigs} />
      </Partition>
    </StrategyForm>
  );
};
