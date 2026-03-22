import type {
  OrderStrategyFormValues,
  StrategyFormCommonProps,
} from '@/components/biz';
import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
  OrderStrategyType,
  OrderTagsInputSelectModal,
  STRATEGY_MAX_WEIGHT,
  StrategyForm,
} from '@/components/biz';
import { useOrderStrategyEnumData } from '@/store/system';
import {
  Checkbox,
  ConfigForm,
  Form,
  Partition,
  inputNumberProps,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { net } from '@slt/net';
import { omsOrderStrategySelectSplitDefaultValues } from '@slt/services';
import { useCallback, useEffect, useMemo } from 'react';

enum SplitType {
  '拆分缺货商品' = 1,
  '拆分预售商品' = 2,
  '拆分退款商品' = 3,
  '按供应商拆分' = 4,
  '按重量拆分' = 5,
  '拆分指定商品' = 6,
}

export const OrderSplitStrategyForm = (props: StrategyFormCommonProps) => {
  const { type, echoId } = props;
  const [form] = Form.useForm<OrderStrategyFormValues>();
  const splitType = Form.useWatch('splitType', form);

  const { orderSplitEnum = [], orderSplitRangeEnum = [] } =
    useOrderStrategyEnumData() || {};

  /** 拆单策略回显默认选中项 */
  const handleGetDefaultValues = useCallback(async () => {
    const res = await net.fetch(omsOrderStrategySelectSplitDefaultValues());
    if (res.success && res.data) {
      const { tagExcludeList = [] } = res.data;
      const formTagExcludeList = tagExcludeList
        .map((r) => ({
          value: r.tagId,
          label: r?.tagName || '',
        }))
        .filter((r) => !!r.label);
      form.setFieldsValue({
        tagExcludeList: formTagExcludeList,
      });
    }
  }, [form]);

  const isEdit = useMemo(() => type === 'edit', [type]);
  const splitTypeExtra = useMemo(() => {
    switch (splitType) {
      case SplitType['拆分缺货商品']:
        return '（按照库存情况，将订单拆分成有货订单和缺货订单）';
      case SplitType['拆分预售商品']:
        return '（同时包含预售和现货商品的订单拆分成一个预售订单和一个现货订单）';
      case SplitType['拆分退款商品']:
        return '（将订单内退款中和退款成功的商品拆分成独立的子订单）';
      case SplitType['拆分指定商品']:
        return '（将订单内指定规格编码商品拆分成独立子订单）';
      case SplitType['按供应商拆分']:
        return '（将不明确分销订单拆分成【多个分销订单】或者【一个或多个分销订单，一个自发订单】）';
      case SplitType['按重量拆分']:
        return '（按指定重量将订单拆分成多个不超重子订单）';
    }
  }, [splitType]);

  useEffect(() => {
    if (isEdit) {
      return;
    }

    handleGetDefaultValues();
  }, [isEdit, handleGetDefaultValues]);

  const baseInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'strategyName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入',
          maxLength: 200,
        },
        formItemProps: {
          label: '策略名称',
          name: 'strategyName',
          rules: [{ required: true, message: '请输入' }],
        },
      },
      {
        key: 'splitType',
        type: 'select',
        fieldProps: {
          placeholder: '请选择',
          options: orderSplitEnum,
          fieldNames: { label: 'value', value: 'key' },
        },
        formItemProps: {
          label: '拆分类型',
          name: 'splitType',
          extra: splitTypeExtra,
          rules: [{ required: true, message: '请选择' }],
        },
      },
      {
        key: 'skuIncludeList',
        formItemProps: {
          label: '指定规格编码',
          name: 'skuIncludeList',
          extra: '（将订单内指定规格编码商品拆分成独立子订单）',
          rules: [{ required: true, message: '请选择或输入' }],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'splitType',
          showCondition: [
            { fieldKey: 'splitType', fieldValue: [SplitType['拆分指定商品']] },
          ],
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
        key: 'splitWeight',
        type: 'inputNumber',
        fieldProps: {
          placeholder: '请输入',
          min: 0,
          max: STRATEGY_MAX_WEIGHT,
          addonAfter: 'kg',
          ...inputNumberProps.fourDecimalsWeight,
        },
        formItemProps: {
          label: '拆分出来的子订单重量小于等于',
          name: 'splitWeight',
          labelCol: { span: 12 },
          rules: [{ required: true, message: '请输入' }],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'splitType',
          showCondition: [
            { fieldKey: 'splitType', fieldValue: [SplitType['按重量拆分']] },
          ],
        },
      },
      {
        key: 'enable',
        type: 'switch',
        colProps: { span: 17 },
        formItemProps: {
          label: '启用状态',
          name: 'enable',
          initialValue: true,
          valuePropName: 'checked',
        },
      },
    ];
    return configs;
  }, [splitTypeExtra, orderSplitEnum]);

  const orderRangeConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'splitRange',
        type: 'radio',
        fieldProps: {
          options: orderSplitRangeEnum.map((r) => ({
            label: r.value,
            value: r.key,
          })),
        },
        formItemProps: {
          name: 'splitRange',
          className: 'pl-lg',
          initialValue: 1,
        },
      },
      {
        key: 'excludeSplit',
        colProps: { span: 8 },
        formItemProps: {
          name: 'excludeSplit',
          valuePropName: 'checked',
          className: 'pl-lg',
          wrapperCol: { span: 24 },
        },
        renderFormItem: () => (
          <Checkbox>
            排除已拆分的订单
            <span className="text-description">
              （已拆分的订单不参与当前策略拆分）
            </span>
          </Checkbox>
        ),
      },
      {
        key: 'excludeMerge',
        colProps: { span: 8 },
        formItemProps: {
          name: 'excludeMerge',
          valuePropName: 'checked',
          wrapperCol: { span: 24 },
        },
        renderFormItem: () => (
          <Checkbox>
            排除已合并的订单
            <span className="text-description">
              （已合并的订单不参与当前策略拆分）
            </span>
          </Checkbox>
        ),
      },
      {
        key: 'tagExcludeList',
        colProps: { span: 9 },
        formItemProps: {
          label: '排除订单标签',
          name: 'tagExcludeList',
          extra: '（包含指定标签的订单不参与当前策略拆分）',
        },
        renderFormItem: () => <OrderTagsInputSelectModal addBtnText="确定" />,
      },
    ];
    return configs;
  }, [orderSplitRangeEnum]);

  return (
    <StrategyForm
      formId="orderSplitStrategyForm"
      form={form}
      isEdit={isEdit}
      echoId={echoId}
      formProps={{ labelWidth: 90 }}
      strategyType={OrderStrategyType['拆单策略']}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
      </Partition>
      <Partition title="订单范围" className="mt-xs flex-1">
        <ConfigForm proportion={1} list={orderRangeConfigs} />
      </Partition>
    </StrategyForm>
  );
};
