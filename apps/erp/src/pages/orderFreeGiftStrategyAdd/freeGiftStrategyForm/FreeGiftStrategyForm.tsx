import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
  GoodsTagsInputSelectModal,
  OrderStrategyType,
  STRATEGY_MAX_NUM,
  StrategyForm,
  getBuyerRemarkConfig,
  getSellerMsgConfig,
  getStrategyBasicConfigs,
  getStrategyDistributorConfig,
  getStrategyShopConfig,
  type OrderFreeGiftStairListDTO,
  type StrategyFormCommonProps,
} from '@/components/biz';
import { useOrderStrategyEnumData } from '@/store/system';
import {
  Checkbox,
  ConfigForm,
  DeleteOutlined,
  EditableTable,
  Flex,
  Form,
  GoodsImage,
  InputNumber,
  Partition,
  PlusOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  Switch,
  SysTooltip,
  Typography,
  inputNumberProps,
  type EditableTableColumnType,
  type FormItemConfigDTO,
  type RcTableReference,
} from '@slt/base-ui';
import { AddGoodsSkuModal } from '@/components/biz';
import { useCallback, useMemo, type LegacyRef } from 'react';
import {
  PromotionGoodsRange,
  PromotionType,
  initStairInfo,
  useFreeGiftStrategyForm,
} from './useFreeGiftStrategyForm';
import { EnableGoodsEnum, maxInputDecimal } from '@slt/utils';

const distributionTypes = [
  GoodsSkuDistributionType.商品,
  GoodsSkuDistributionType.分销,
  GoodsSkuDistributionType.组合,
  GoodsSkuDistributionType.分销组合,
];

export const FreeGiftStrategyForm = (props: StrategyFormCommonProps) => {
  const {
    isEdit,
    form,
    promotionIsFullAmount,
    stairInfo,
    refList,
    echoId,
    handleValidate,
    handleUpdateFreeGiftList,
    handleDeleteStairFreeGift,
    handleAddStair,
    handleDeleteStair,
    handleAddStairFreeGift,
    handleEchoFreeGift,
    handleAddModalCanClose,
    handleEcho,
  } = useFreeGiftStrategyForm(props);

  const { giftTypeEnum = [], giftStrategyGoodsTypeEnum = [] } =
    useOrderStrategyEnumData() || {};

  const inputProps = useMemo(() => {
    if (promotionIsFullAmount) {
      return { max: maxInputDecimal, precision: 2, ...inputNumberProps.price };
    } else {
      return { max: STRATEGY_MAX_NUM, precision: 0, ...inputNumberProps.int };
    }
  }, [promotionIsFullAmount]);

  const getStairColumns = useCallback(
    ({
      editable,
      showDelete,
      stairIdx,
    }: {
      editable: boolean;
      showDelete: boolean;
      stairIdx: number;
    }) => {
      const columns: EditableTableColumnType<OrderFreeGiftStairListDTO>[] = [
        {
          titleRender: () => <SettingOutlined className="text-description" />,
          key: 'index',
          editable: false,
          width: 'rowIndex',
          render: (_, index) => Number(index) + 1,
        },
        {
          title: '图片',
          key: 'imgUrl',
          width: 100,
          editable: false,
          render: (record) => {
            if (!record?.imgUrl) {
              return '-';
            }

            return (
              <GoodsImage
                size="small"
                key={record?.imgUrl}
                src={record?.imgUrl}
              />
            );
          },
        },
        {
          title: '规格编码',
          key: 'goodsSkuNo',
          width: 'action',
          editable: false,
        },
        {
          title: '规格',
          key: 'goodsSkuName',
          width: 'action',
          editable: false,
        },
        {
          title: '单次赠送数量',
          key: 'once',
          width: 'action',
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 1,
            max: 99999999,
            ...inputNumberProps.int,
            placeholder: '',
          },
          formItemProps: {
            initialValue: 1,
            rules: [{ required: true, message: '请输入单次赠送数量' }],
          },
        },
        {
          title: '赠品总数量',
          key: 'total',
          width: 'action',
          editable,
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 1,
            max: 99999999,
            ...inputNumberProps.int,
            placeholder: '',
          },
          formItemProps: {
            disabledFunc: (record) => !!record.limit && !!record.key,
            rulesWithRecord: (record) => [
              {
                required: !(record.limit && record.key),
                message: '请输入赠品总数量',
              },
            ],
          },
        },
        {
          title: '剩余可赠送数量',
          key: 'remain',
          width: 'action',
          editable: false,
        },
        {
          title: '操作',
          key: 'action',
          width: 60,
          editable: false,
          render: (record) =>
            showDelete ? (
              <Typography.Link
                onClick={() => handleDeleteStairFreeGift(stairIdx, record)}
              >
                删除
              </Typography.Link>
            ) : null,
        },
      ];
      return columns;
    },
    [handleDeleteStairFreeGift],
  );

  const baseInfoConfigs = useMemo(() => {
    const basicConfigs = getStrategyBasicConfigs();

    const configs: FormItemConfigDTO[] = [
      basicConfigs[0],
      {
        ...basicConfigs[1],
        fieldProps: {
          hideLongValid: true,
          fieldNames: {
            start: 'startEffectiveTime',
            end: 'endEffectiveTime',
            longValid: 'permanentValidity',
          },
        },
      },
      basicConfigs[2],
      {
        key: 'giftType',
        type: 'radio',
        colProps: { span: 17 },
        fieldProps: {
          options: giftTypeEnum.map((r) => ({ label: r.value, value: r.key })),
        },
        formItemProps: {
          label: '促销类型',
          name: 'giftType',
          labelCol: { span: 2 },
          initialValue: PromotionType['满数量送'],
        },
      },
    ];
    return configs;
  }, [giftTypeEnum]);

  const conditionConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyShopConfig('限定店铺'),
      ...getStrategyDistributorConfig({
        label: '限定分销商',
        isMultiple: true,
      }),
      ...getSellerMsgConfig(),
      ...getBuyerRemarkConfig(),
      {
        key: 'goodsType',
        type: 'select',
        fieldProps: {
          options: giftStrategyGoodsTypeEnum,
          fieldNames: { label: 'value', value: 'key' },
        },
        formItemProps: {
          label: '限定商品范围',
          name: 'goodsType',
          initialValue: PromotionGoodsRange['不限制商品'],
        },
      },
      {
        key: 'spuTagIncludeList',
        formItemProps: {
          label: '指定商品标签',
          name: 'spuTagIncludeList',
          rules: [
            {
              required: true,
              message: '请选择指定商品标签',
            },
          ],
        },
        renderFormItem: () => (
          <GoodsTagsInputSelectModal inputProps={{ placeholder: '请选择' }} />
        ),
        itemUpdateConfig: {
          shouldUpdateKey: 'goodsType',
          showCondition: [
            {
              fieldKey: 'goodsType',
              fieldValue: [PromotionGoodsRange['指定商品标签']],
            },
          ],
        },
      },
      {
        key: 'skuIncludeList',
        formItemProps: {
          label: '指定规格编码',
          name: 'skuIncludeList',
          rules: [{ required: true, message: '请选择或输入' }],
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
        itemUpdateConfig: {
          shouldUpdateKey: 'goodsType',
          showCondition: [
            {
              fieldKey: 'goodsType',
              fieldValue: [PromotionGoodsRange['指定规格编码']],
            },
          ],
        },
      },
      {
        key: 'shopSpuIds',
        type: 'input',
        fieldProps: {
          placeholder: '多个指定商品店铺ID以英文逗号(,)隔开',
        },
        formItemProps: {
          name: 'shopSpuIds',
          label: '指定店铺商品ID',
          rules: [{ required: true, message: '请输入' }],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'goodsType',
          showCondition: [
            {
              fieldKey: 'goodsType',
              fieldValue: [PromotionGoodsRange['指定店铺商品ID']],
            },
          ],
        },
      },
    ];
    return configs;
  }, [giftStrategyGoodsTypeEnum]);

  return (
    <StrategyForm
      formId="freeGiftStrategyForm"
      form={form}
      isEdit={isEdit}
      echoId={echoId}
      formProps={{ labelWidth: 100 }}
      strategyType={OrderStrategyType['赠品策略']}
      onValidate={handleValidate}
      onEcho={handleEcho}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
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
                '开启“叠加计算”后，订单参与了其他促销后还能参与当前促销，不勾选则不能再参与当前促销',
              icon: <QuestionCircleOutlined />,
            }}
          >
            <Switch />
          </Form.Item>
          <Form.Item
            label="赠品数量倍增"
            name="multiply"
            valuePropName="checked"
            initialValue={false}
            className="w-[14%]"
            labelCol={{ span: 14 }}
            tooltip={{
              title:
                '开启“赠品倍增”后，订单满足此策略可实现多买多送，例如策略设置为买5送1，则买10送2，买15送3，如果不开启参数，买10还是送1',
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
      <Partition title="赠送方案" className="mt-xs">
        <Form.List name="stairInfo">
          {(fields, { add, remove }) => (
            <>
              {fields.length < 5 ? (
                <Form.Item className="mb-xs">
                  <Typography.Link
                    className="!text-base"
                    onClick={() => {
                      add(initStairInfo);
                      handleAddStair();
                    }}
                  >
                    <PlusOutlined className="mr-xxs" />
                    新增阶梯
                  </Typography.Link>
                </Form.Item>
              ) : null}
              {fields.map(({ key, name }, idx) => {
                const currentStair = stairInfo?.[idx];
                const { totalLimitation, giftData = [] } = currentStair || {};

                return (
                  <div key={idx} className="mb-xs bg-fill-quaternary p-sm">
                    <Flex justify="space-between" align="center">
                      <span className="mb-xs text-base font-strong">
                        第 {idx + 1} 阶梯
                      </span>
                      {fields.length > 1 ? (
                        <DeleteOutlined
                          className="text-[18px] text-blue"
                          onClick={() => {
                            remove(key);
                            handleDeleteStair(idx);
                          }}
                        />
                      ) : null}
                    </Flex>
                    <Flex align="center" gap={24}>
                      <Flex
                        align="center"
                        gap={4}
                        className="text-text-secondary"
                      >
                        <Form.Item
                          className="mb-md flex-1"
                          label={
                            <span className="text-text-secondary">
                              每购买商品
                              {promotionIsFullAmount ? '金额' : '件数'}满
                            </span>
                          }
                          name={[name, 'fullNumber']}
                          initialValue={1}
                          rules={[
                            {
                              validator: (_, value) => {
                                if (!value) {
                                  return Promise.reject(new Error('请输入'));
                                }

                                if (idx > 0) {
                                  // 阶梯的满赠值必须递增
                                  const lastFullNumber =
                                    stairInfo?.[idx - 1]?.fullNumber || 1;
                                  if (Number(value) <= Number(lastFullNumber)) {
                                    return Promise.reject(
                                      new Error('满赠值必须大于上一级阶梯的值'),
                                    );
                                  }
                                }

                                return Promise.resolve();
                              },
                            },
                          ]}
                        >
                          <InputNumber
                            placeholder="请输入"
                            min={1}
                            {...inputProps}
                          />
                        </Form.Item>
                        <span className="mb-md">
                          {promotionIsFullAmount ? '元' : '件'}送赠品
                        </span>
                      </Flex>
                      {giftData.length < 20 ? (
                        <AddGoodsSkuModal
                          title="添加赠品"
                          tableId="1733465991"
                          selectionType="checkbox"
                          extraParams={{
                            enable: EnableGoodsEnum.启用,
                          }}
                          distributionTypes={distributionTypes}
                          trigger={(onClick) => {
                            return (
                              <Typography.Link
                                className="mb-md"
                                onClick={onClick}
                              >
                                <PlusOutlined className="mr-xxs" />
                                添加赠品
                              </Typography.Link>
                            );
                          }}
                          echoData={() => handleEchoFreeGift(idx)}
                          onOk={(values) => handleAddStairFreeGift(values, idx)}
                          onModalCanClose={handleAddModalCanClose}
                          clearSelectedRowsWhenPageSizeChange={false}
                        />
                      ) : null}
                      <Form.Item
                        noStyle
                        name={[name, 'totalLimitation']}
                        valuePropName="checked"
                        initialValue={false}
                      >
                        <Checkbox className="mb-md text-text-secondary">
                          限制赠品数量
                          <SysTooltip title="开启“限制赠品数量”后，当赠品累计赠送数量达到指定数量后，后续订单不会再赠送此商品" />
                        </Checkbox>
                      </Form.Item>
                    </Flex>
                    <Form.Item
                      name={[name, 'giftData']}
                      rules={[
                        {
                          validator: (_, list) => {
                            if (!list?.length) {
                              return Promise.reject(new Error('请添加赠品'));
                            }

                            return Promise.resolve();
                          },
                        },
                      ]}
                      wrapperCol={{ span: 24 }}
                    >
                      <EditableTable
                        className="border border-solid border-fill-secondary"
                        resizableHeader
                        id="freeGiftStrategyStair"
                        rowKey="skuId"
                        ref={
                          refList[idx] as unknown as
                            | LegacyRef<RcTableReference>
                            | undefined
                        }
                        columns={getStairColumns({
                          stairIdx: idx,
                          editable: !!totalLimitation,
                          showDelete: giftData.length > 1,
                        })}
                        dataSource={giftData}
                        pagination={false}
                        handleSave={(_, list) => {
                          handleUpdateFreeGiftList(idx, list ?? []);
                        }}
                      />
                    </Form.Item>
                  </div>
                );
              })}
            </>
          )}
        </Form.List>
      </Partition>
    </StrategyForm>
  );
};
