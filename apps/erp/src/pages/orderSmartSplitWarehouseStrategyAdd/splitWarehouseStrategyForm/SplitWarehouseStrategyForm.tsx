import { useMemo, type LegacyRef } from 'react';
import { debounce } from 'lodash-es';
import {
  OrderStrategyType,
  SelectAddressModal,
  StrategyForm,
  getBuyerRemarkConfig,
  getFlagFormItemConfig,
  getOrderBusinessTypeConfig,
  getOrderChannelTypeConfig,
  getSellerMsgConfig,
  getStrategyBasicConfigs,
  getStrategyCommonConfigs,
  getStrategyDistributorConfig,
  getStrategyInputNumberRangeConfigs,
  getStrategyShopConfig,
  getStrategyWarehouseConfig,
  type WarehouseAssignPriorityListDTO,
} from '@/components/biz';
import {
  Col,
  ConfigForm,
  EditableTable,
  EditOutlined,
  Flex,
  Form,
  inputNumberProps,
  Partition,
  Radio,
  Typography,
  type EditableTableProps,
  type FormItemConfigDTO,
  type RcTableReference,
} from '@slt/base-ui';
import { basicQueryPlatformMapping } from '@slt/services';
import {
  useSplitWarehouseStrategyForm,
  type SplitWarehouseStrategyFormProps,
} from './useSplitWarehouseStrategyForm';

const defaultText = '未设定则默认全部省份可发货';

export const SplitWarehouseStrategyForm = (
  props: SplitWarehouseStrategyFormProps,
) => {
  const {
    echoId,
    inventoryIntelligenceWarehouseEnable,
    isEdit,
    form,
    flagType = [],
    orderSrcChannelEnum = [],
    orderBusinessTypeEnum = [],
    editableTableRef,
    warehouseAssignPriorityList,
    onEchoValues,
    onRowDataChange,
    onProvinceChange,
    onValuesChange,
    onValidate,
  } = useSplitWarehouseStrategyForm(props);

  const baseInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyBasicConfigs(),
      ...getStrategyWarehouseConfig({
        required: true,
        ...(inventoryIntelligenceWarehouseEnable
          ? { name: 'warehouseIds', isMultiple: true, labelInValue: true }
          : {}),
      }),
      {
        key: 'enable',
        type: 'switch',
        colProps: { span: 17 },
        formItemProps: {
          label: '启用状态',
          name: 'enable',
          labelCol: { span: 2 },
          initialValue: true,
          valuePropName: 'checked',
        },
      },
    ];
    return configs;
  }, [inventoryIntelligenceWarehouseEnable]);

  const conditionConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      ...getStrategyShopConfig(),
      ...getStrategyDistributorConfig({ isMultiple: true }),
      ...getOrderChannelTypeConfig({
        options: orderSrcChannelEnum,
        isMultiple: true,
      }),
      ...getOrderBusinessTypeConfig({
        options: orderBusinessTypeEnum,
        isMultiple: true,
      }),
      {
        key: 'platformTypes',
        type: 'apiSelect',
        formItemProps: {
          label: '平台类型',
          name: 'platformTypes',
        },
        fieldProps: {
          allowClear: true,
          showSearch: false,
          labelInValue: true,
          placeholder: '请选择',
          mode: 'multiple',
          fieldNames: { label: 'desc' },
          request: basicQueryPlatformMapping,
        },
      },
      ...getSellerMsgConfig(),
      ...getBuyerRemarkConfig(),
      ...getFlagFormItemConfig({ radioOptions: flagType }),
      ...getStrategyInputNumberRangeConfigs(),
      ...getStrategyCommonConfigs(),
    ];
    return configs;
  }, [flagType, orderSrcChannelEnum, orderBusinessTypeEnum]);

  const columns =
    useMemo((): EditableTableProps<WarehouseAssignPriorityListDTO>['columns'] => {
      return [
        {
          width: 'action',
          title: '仓库名称',
          key: 'warehouseName',
          editable: false,
        },
        {
          width: 600,
          title: '限定发货省份',
          key: 'provinces',
          editable: false,
          render: (record, index) => {
            const { provinces = [] } = record || {};
            const provinceName = provinces
              ?.map((item) => item.label)
              .join('、');
            const defaultValue = provinces?.map((item) => [item]);

            return (
              <Flex>
                <Typography.Text
                  title={provinceName || defaultText}
                  className={!provinceName ? 'text-text-secondary' : ''}
                >
                  {provinceName || defaultText}
                </Typography.Text>
                <SelectAddressModal
                  level={1}
                  defaultValue={defaultValue}
                  handleSelected={(value) => onProvinceChange(value, index)}
                  trigger={(onClick) => (
                    <EditOutlined
                      className="cursor-pointer pl-xxs text-primary"
                      onClick={onClick}
                    />
                  )}
                />
              </Flex>
            );
          },
        },
        {
          width: 'action',
          title: '发货优先级',
          key: 'warehouseOrder',
          valueType: 'inputNumber',
          tooltips: '设定仓库发货优先级，数字越小，优先级越高，范围1~999',
          fieldProps: {
            ...inputNumberProps.int,
            min: 1,
            max: 999,
          },
          formItemProps: {
            rules: [{ required: true, message: '请输入发货优先级' }],
          },
        },
      ];
    }, [onProvinceChange]);

  return (
    <StrategyForm
      formId="splitWarehouseStrategyForm"
      form={form}
      formProps={{ labelCol: { span: 4 }, onValuesChange }}
      isEdit={isEdit}
      echoId={echoId}
      strategyType={OrderStrategyType['智能分仓策略']}
      onEcho={onEchoValues}
      onValidate={onValidate}
    >
      <Partition title="策略基本信息">
        <ConfigForm proportion={3} list={baseInfoConfigs} />
      </Partition>
      <Partition title="业务限制条件" className="mt-xs flex-1">
        <ConfigForm proportion={3} list={conditionConfigs} />
      </Partition>
      {inventoryIntelligenceWarehouseEnable ? (
        <Partition title="库存拆分规则" className="mt-xs flex-1">
          <Col span={8}>
            <Form.Item
              label="库存不足处理方式"
              name="lowInventoryHandleType"
              labelCol={{ span: 4 }}
              initialValue={1}
            >
              <Radio.Group
                options={[
                  { label: '不拆单', value: 1 },
                  { label: '按库存拆单', value: 2 },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Typography.Text>仓库分配优先级</Typography.Text>
            <Form.Item
              label=""
              name="warehouseAssignPriorityList"
              className="mt-xs"
            >
              <EditableTable
                id="1757311960"
                rowKey="warehouseId"
                ref={
                  editableTableRef as unknown as
                    | LegacyRef<RcTableReference>
                    | undefined
                }
                resizableHeader
                pagination={false}
                columns={columns}
                dataSource={warehouseAssignPriorityList}
                scroll={{ y: 500 }}
                handleSave={debounce(onRowDataChange, 200)}
              />
            </Form.Item>
          </Col>
        </Partition>
      ) : null}
    </StrategyForm>
  );
};
