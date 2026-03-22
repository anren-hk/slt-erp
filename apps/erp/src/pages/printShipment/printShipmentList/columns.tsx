import type { FormInstance, TableColumnType } from '@slt/base-ui';
import {
  Checkbox,
  ColumnWidth,
  CustomCollapse,
  FlagFilled,
  Flex,
  Form,
  getDateTimeRanges,
  GoodsImage,
  Input,
  InputNumber,
  inputNumberProps,
  LocalSearchSelect,
  Space,
  Tag,
  Tooltip,
  TypographyV2,
} from '@slt/base-ui';
import {
  flagColorOptions,
  OrderStatus,
  OrderStatusColor,
} from '@/pages/order/orderManagement/constants';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import { OrderTag } from '@/pages/order/components/orderTag/OrderTag';
import { LeftDeliveryTimeTag } from '@/pages/order/orderManagement/orderList/components/leftDeliveryTimeTag/LeftDeliveryTimeTag';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import {
  basicDistributorMerchantSelectInput,
  basicQueryPlatformMapping,
  cloudWarehouseDockingOwnerSelectInput,
  type SaleOrderDeliveryPageDTO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { LogisticsDetailDrawer } from '@/components/biz/logisticsDetailDrawer/LogisticsDetailDrawer';
import { BatchInputQuery, type QueryFormListItem } from '@slt/biz-ui';
import {
  businessTypeOptions,
  commonStyle,
  dateTypeOptions,
  flagOptions,
  inspectionStatusOptions,
  lineNode,
  logisticsNumberOptions,
  orderStatusOptions,
  printStatusOptions,
  remarkOptions,
  skuCodeOptions,
  tagOptions,
} from '@/pages/order/orderManagement/constants';
import dayjs from 'dayjs';
import { RadioInputGroupFormItem } from '@/pages/order/components/radioInputGroupFormItem/RadioInputGroupFormItem';
import { ReceiverInfoFormItem } from '@/pages/order/components/receiverInfoFormItem/ReceiverInfoFormItem';
import type { QueryFormValues } from '../types';
import {
  FlagCheckboxGroup,
  OrderTagsInputSelectModal,
  PlatformShopTreeSelect,
} from '@/components/biz';
import { enumToOptions, TimeoutPeriodOptions } from '@slt/utils';
import { BuyerSellerRemarkFormItem } from '@/pages/order/components/buyerSellerRemarkFormItem/BuyerSellerRemarkFormItem';
import { srcChannelListOptions } from '@/pages/order/constants';

export const getColumns = (): TableColumnType<SaleOrderDeliveryPageDTO>[] => {
  return [
    {
      width: ColumnWidth.Action,
      title: '标记',
      dataIndex: 'orderMarkList',
      key: 'orderMarkList',
      render: (_, record) => {
        const { orderMarkList } = record || {};
        return <OrderMarkTag orderMarkList={orderMarkList} />;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '标签',
      dataIndex: 'tag',
      key: 'tag',
      sort: true,
      render: (value: string) => (value ? <OrderTag orderTag={value} /> : null),
    },
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'id',
      key: 'id',
      sort: true,
      render: (value: string) => {
        return value ? (
          <OrderDetails saleOrderId={value} text={value} copyable />
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      sort: true,
      render: (value) => {
        return value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
      sort: true,
      render: (value) => {
        return value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '订单状态',
      dataIndex: 'orderStatusCaption',
      key: 'orderStatusCaption',
      sort: true,
      render: (value, record) => {
        const { orderStatus, exceptionName } = record;
        return value ? (
          <Tag
            color={
              OrderStatusColor[orderStatus as keyof typeof OrderStatusColor]
            }
            className="rounded-sm"
          >
            {value}
            {OrderStatus.Exception === (orderStatus as OrderStatus) &&
            exceptionName
              ? `（${exceptionName}）`
              : null}
          </Tag>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流单打印',
      dataIndex: 'printStatusCaption',
      key: 'printStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '打印序号',
      dataIndex: 'printIndex',
      key: 'printIndex',
    },
    {
      width: ColumnWidth.Action,
      title: '物流单打印次数',
      dataIndex: 'printCount',
      key: 'printCount',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '发货单打印',
      dataIndex: 'deliveryOrderPrintStatusCaption',
      key: 'deliveryOrderPrintStatusCaption',
      sort: true,
    },
    // {
    //   width: ColumnWidth.Action,
    //   title: '异常说明',
    //   dataIndex: 'exceptionDesc',
    //   key: 'exceptionDesc',
    // },
    {
      width: ColumnWidth.Action,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '货主',
      dataIndex: 'ownerWarehouseName',
      key: 'ownerWarehouseName',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '配送方式',
      dataIndex: 'deliveryMethCaption',
      key: 'deliveryMethCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
      sort: true,
      render: (_, record) => {
        const { orderStatus, logisticsName, deliveryLogisticsName } = record;
        const text =
          OrderStatus.Delivered === (orderStatus as OrderStatus)
            ? deliveryLogisticsName
            : logisticsName;
        return text ? (
          <TypographyV2.Text copyable>{text}</TypographyV2.Text>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      sort: true,
      render: (value: string, record) => {
        return (
          <LogisticsDetailDrawer logisticsNo={value} saleOrderId={record.id} />
        );
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家指定物流',
      dataIndex: 'designatedLogisticsName',
      key: 'designatedLogisticsName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家留言',
      dataIndex: 'buyerWords',
      key: 'buyerWords',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '旗帜&卖家备注',
      dataIndex: 'sellerWords',
      key: 'sellerWords',
      sort: true,
      render: (value: string, record) => {
        const { sellerFlagKv } = record;
        return (
          <Flex gap={2} className="w-full">
            {sellerFlagKv ? (
              <FlagFilled
                className="text-[20px]"
                style={{ color: sellerFlagKv?.value }}
              />
            ) : null}
            <TypographyV2.Text title={value}>{value}</TypographyV2.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '系统备注',
      dataIndex: 'remark',
      key: 'remark',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
      sort: true,
      render: (value, record) => {
        const { shopLogoUrl } = record;
        return (
          <Flex align="center">
            {shopLogoUrl ? (
              <GoodsImage
                src={shopLogoUrl}
                size="small"
                wrapperClassName="mr-xxs"
              />
            ) : null}
            <TypographyV2.Text>{value}</TypographyV2.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '买家账号',
      dataIndex: 'buyerNick',
      key: 'buyerNick',
      sort: true,
      render: (text, record) => {
        const { platformContactLogUrl } = record;
        return (
          <Space>
            {platformContactLogUrl ? (
              <GoodsImage size="small" src={platformContactLogUrl} />
            ) : null}
            {text}
          </Space>
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '剩余发货时间',
      dataIndex: 'leftDeliveryTime',
      key: 'leftDeliveryTime',
      sort: true,
      render: (_, record) => {
        const { leftDeliveryTime, deadlineDeliveryFlag } = record;
        return (
          <LeftDeliveryTimeTag
            leftDeliveryTime={leftDeliveryTime}
            deadlineDeliveryFlag={deadlineDeliveryFlag}
          />
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '截止发货时间',
      dataIndex: 'deadlineDeliveryTime',
      key: 'deadlineDeliveryTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '客户',
      dataIndex: 'distributorName',
      key: 'distributorName',
    },
    {
      width: ColumnWidth.Remark,
      title: '预估重量（kg）',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '商家实收',
      dataIndex: 'sellerActualReceiveAmount',
      key: 'sellerActualReceiveAmount',
      sort: true,
      tooltips:
        '商家实际收到的打款金额，包含运费和平台优惠。商家实收=商品销售金额+运费收入（不包含退款成功和线上发货自动终止的明细）',
    },
    {
      width: ColumnWidth.Remark,
      title: '原始商家实收',
      dataIndex: 'originalSarAmount',
      key: 'originalSarAmount',
      sort: true,
      tooltips: '商家实际收到的打款金额，包含运费和平台优惠',
    },
    {
      width: ColumnWidth.Remark,
      title: '商品数量',
      dataIndex: 'goodsPackageNum',
      key: 'goodsPackageNum',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品种类',
      dataIndex: 'goodsCategoryNum',
      key: 'goodsCategoryNum',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '下单时间',
      dataIndex: 'orderCreateTime',
      key: 'orderCreateTime',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '付款时间',
      dataIndex: 'payTime',
      key: 'payTime',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '发货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '验货状态',
      dataIndex: 'inspectionStatusCaption',
      key: 'inspectionStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '验货时间',
      dataIndex: 'inspectionTime',
      key: 'inspectionTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '线上交易状态',
      dataIndex: 'mallOrderStatusCaption',
      key: 'mallOrderStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '同步发货状态',
      dataIndex: 'syncDeliveryStatusCaption',
      key: 'syncDeliveryStatusCaption',
      sort: true,
      render: (value, record) => {
        const { syncDeliveryStatus, syncDeliveryFailReason } = record;
        /**3：获取单号失败、6：同步发货失败*/
        if (
          !isNil(syncDeliveryStatus) &&
          [3, 6].includes(syncDeliveryStatus) &&
          syncDeliveryFailReason
        ) {
          return <Tooltip title={syncDeliveryFailReason}>{value}</Tooltip>;
        }

        return value;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '业务员',
      dataIndex: 'salesManIdCaption',
      key: 'salesManIdCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '订单来源',
      dataIndex: 'srcChannelCaption',
      key: 'srcChannelCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '称重重量（kg）',
      dataIndex: 'weighWeight',
      key: 'weighWeight',
      tooltips: '订单经过称重操作记录的重量',
      sort: true,
    },
  ];
};

export const getSearchColumns = (props: {
  form: FormInstance<QueryFormValues>;
  orderStatusList?: number[];
}): QueryFormListItem[] => {
  const { form, orderStatusList } = props;

  const newOrderStatusOptions = orderStatusOptions.filter((item) =>
    [OrderStatus.Delivering, OrderStatus.Delivered].includes(item.value),
  );

  return [
    {
      type: 'collection',
      formItemProps: {
        label: '日期类型',
        name: '',
      },
      fieldProps: {
        isRetainLastValue: true,
        nameOptions: dateTypeOptions?.map((item) => {
          return {
            type: 'rangePicker',
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              fieldNames: {
                start: `${item.value}Start`,
                end: `${item.value}End`,
              },
              showTime: {
                defaultValue: [
                  dayjs('00:00:00', 'HH:mm:ss'),
                  dayjs('23:59:59', 'HH:mm:ss'),
                ],
              },
              minDate: dayjs('1990'),
              presets: getDateTimeRanges(),
              allowEmpty: [true, true],
            },
          };
        }),
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '内部订单号',
        name: 'saleOrderIdList',
      },
      fieldProps: {
        placeholder: '请输入内部订单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '线上交易单号',
        name: 'extOriginalIdList',
      },
      fieldProps: {
        placeholder: '请输入线上交易单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '原始订单号',
        name: 'sourceExtOriginalIdList',
      },
      fieldProps: {
        placeholder: '请输入原始订单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      key: 'logisticsNoList',
      renderFormItem: () => {
        return (
          <RadioInputGroupFormItem
            form={form}
            radioOptions={logisticsNumberOptions}
            showBatchInput
            radioFormItemProps={{
              label: '物流单号',
              name: 'logisticsNoFlag',
              style: { marginBottom: 8 },
              initialValue: 3,
            }}
            inputFormItemProps={{
              label: '',
              name: 'logisticsNoList',
            }}
            disabledList={[2, 3]}
          />
        );
      },
    },
    {
      key: 'receiverInfo',
      renderFormItem: () => {
        return <ReceiverInfoFormItem form={form} />;
      },
    },
    {
      key: 'orderStatusList',
      renderFormItem: () => {
        return (
          <CustomCollapse title="订单状态">
            <Form.Item
              label=""
              name="orderStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
              initialValue={[OrderStatus.Delivering]}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {newOrderStatusOptions.map((item) => {
                  const isSelected = orderStatusList?.includes(item.value);
                  return (
                    <Checkbox
                      key={item.value}
                      value={item.value}
                      className={`px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                    >
                      {item.label}
                    </Checkbox>
                  );
                })}
              </Checkbox.Group>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      type: 'warehouseTableSelect',
      key: 'warehouseIdList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseIdList',
      },
    },
    {
      type: 'apiSelect',
      key: 'ownerWarehouseDockingIdList',
      formItemProps: {
        label: '货主',
        name: 'ownerWarehouseDockingIdList',
      },
      fieldProps: {
        request: cloudWarehouseDockingOwnerSelectInput,
        mode: 'multiple',
      },
    },
    {
      type: 'clientTableSelect',
      key: 'distributorIdList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
      formItemProps: {
        label: '客户',
        name: 'distributorIdList',
      },
      request: basicDistributorMerchantSelectInput,
      selectTableProps: {
        selectField: 'key',
      },
    },
    {
      type: 'logisticsCompanySelect',
      key: 'logisticsIdList',
      formItemProps: {
        label: '物流公司',
        name: 'logisticsIdList',
      },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'shopIdList',
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
      renderFormItem: () => {
        return <PlatformShopTreeSelect />;
      },
    },
    {
      type: 'apiSelect',
      key: 'platformTypeList',
      formItemProps: {
        label: '平台类型',
        name: 'platformTypeList',
      },
      fieldProps: {
        request: basicQueryPlatformMapping,
        mode: 'multiple',
        fieldNames: {
          label: 'desc',
          value: 'value',
        },
      },
    },
    {
      type: 'localSearchSelect',
      key: 'printStatus',
      formItemProps: {
        label: '物流单打印',
        name: 'printStatus',
      },
      fieldProps: {
        options: printStatusOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'rangeInputNumber',
      formItemProps: {
        label: '物流单打印次数',
        name: 'printCount',
      },
      fieldProps: {
        placeholder: '请输入',
        fieldNames: {
          start: 'printCountStart',
          end: 'printCountEnd',
        },
        startInputProps: {
          controls: true,
          min: 0,
          max: 9999,
          ...inputNumberProps.int,
        },
        endInputProps: {
          controls: true,
          min: 0,
          max: 9999,
          ...inputNumberProps.int,
        },
      },
    },
    {
      type: 'localSearchSelect',
      key: 'deliveryOrderPrintStatus',
      formItemProps: {
        label: '发货单打印',
        name: 'deliveryOrderPrintStatus',
      },
      fieldProps: {
        options: printStatusOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'localSearchSelect',
      key: 'inspectionStatus',
      formItemProps: {
        label: '验货状态',
        name: 'inspectionStatus',
      },
      fieldProps: {
        options: inspectionStatusOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'localSearchSelect',
      key: 'leftProcessQueryType',
      formItemProps: {
        label: '剩余发货时间',
        name: 'leftProcessQueryType',
      },
      fieldProps: {
        options: enumToOptions(TimeoutPeriodOptions),
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      key: 'buyerSellerRemark',
      renderFormItem: () => {
        return <BuyerSellerRemarkFormItem form={form} />;
      },
    },
    {
      type: 'collection',
      formItemProps: {
        label: '',
      },
      fieldProps: {
        nameOptions: tagOptions?.map((item) => {
          return {
            key: item.key,
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            renderFormItem: () => {
              return <OrderTagsInputSelectModal addBtnText="确定" />;
            },
          };
        }),
      },
    },
    {
      type: 'collection',
      formItemProps: {
        label: '',
      },
      fieldProps: {
        nameOptions: flagOptions?.map((item) => {
          return {
            key: item.key,
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            renderFormItem: () => {
              return <FlagCheckboxGroup options={flagColorOptions} />;
            },
          };
        }),
      },
    },
    {
      key: 'remarkFlag',
      formItemProps: {
        label: '',
        name: 'remarkFlag',
      },
      renderFormItem: () => {
        return (
          <RadioInputGroupFormItem
            form={form}
            radioOptions={remarkOptions}
            radioFormItemProps={{
              label: '系统备注',
              name: 'remarkFlag',
              initialValue: 1,
            }}
            inputFormItemProps={{
              label: '',
              name: 'remark',
            }}
            disabledList={[1, 3]}
          />
        );
      },
    },
    {
      key: 'flagValue',
      formItemProps: {
        label: '',
        name: 'flagValue',
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="商品信息">
            {/**包含/排除-规格编码 */}
            <Form.Item
              label=""
              name="skuCodeType"
              initialValue="includeSkuCodeList"
              wrapperCol={{ span: 24 }}
            >
              <LocalSearchSelect
                placeholder="请选择"
                options={skuCodeOptions}
              />
            </Form.Item>
            <BatchInputQuery
              form={form}
              formItemProps={{
                label: '',
                name: 'skuCodeValue',
                wrapperCol: { span: 24 },
              }}
            />
            <Form.Item
              label="商品备注"
              name="goodsRemarks"
              wrapperCol={{ span: 24 }}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item
              label="商品数量"
              layout="vertical"
              style={{ marginBottom: 8 }}
            >
              <Form.Item name="packageNumMin" style={commonStyle}>
                <InputNumber
                  placeholder="请输入"
                  {...inputNumberProps.int}
                  min={0}
                />
              </Form.Item>
              {lineNode}
              <Form.Item name="packageNumMax" style={commonStyle}>
                <InputNumber
                  placeholder="请输入"
                  {...inputNumberProps.int}
                  min={0}
                />
              </Form.Item>
            </Form.Item>

            <Form.Item
              label="商品种类"
              layout="vertical"
              style={{ marginBottom: 8 }}
            >
              <Form.Item name="categoryNumMin" style={commonStyle}>
                <Input placeholder="请输入" />
              </Form.Item>
              {lineNode}
              <Form.Item name="categoryNumMax" style={commonStyle}>
                <Input placeholder="请输入" />
              </Form.Item>
            </Form.Item>

            <Form.Item
              label="预估重量"
              layout="vertical"
              style={{ marginBottom: 8 }}
            >
              <Form.Item name="weightMin" style={commonStyle}>
                <InputNumber
                  placeholder="请输入"
                  {...inputNumberProps.fourDecimalsWeight}
                  min={0}
                />
              </Form.Item>
              {lineNode}
              <Form.Item name="weightMax" style={commonStyle}>
                <InputNumber
                  placeholder="请输入"
                  {...inputNumberProps.fourDecimalsWeight}
                  min={0}
                />
              </Form.Item>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      type: 'localSearchSelect',
      key: 'businessTypeList',
      formItemProps: {
        label: '业务类型',
        name: 'businessTypeList',
      },
      fieldProps: {
        options: businessTypeOptions,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'srcChannelList',
      formItemProps: {
        label: '订单来源',
        name: 'srcChannelList',
      },
      fieldProps: {
        options: srcChannelListOptions,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
  ];
};
export const summaryData = [
  {
    key: 'sellerActualReceiveAmount',
    needDecimals: 2,
  },
  {
    key: 'originalSarAmount',
    needDecimals: 2,
  },
  {
    key: 'goodsPackageNum',
  },
];

export const batchQueryFieldsConfig = [
  {
    label: '内部订单号',
    fieldName: 'saleOrderIdList',
  },
  {
    label: '线上交易单号',
    fieldName: 'extOriginalIdList',
  },
  {
    label: '原始订单号',
    fieldName: 'sourceExtOriginalIdList',
  },
  {
    label: '买家账号',
    fieldName: 'buyerNickList',
  },
  {
    label: '手机号',
    fieldName: 'receiveMobileList',
  },
  {
    label: '收货人',
    fieldName: 'receiveNameList',
  },
  {
    label: '包含任一规格编码',
    fieldName: 'includeSkuCodeList',
  },
  {
    label: '排除任一规格编码',
    fieldName: 'excludeSkuCodeList',
  },
];
