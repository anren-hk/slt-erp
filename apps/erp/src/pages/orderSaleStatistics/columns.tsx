import {
  Checkbox,
  CustomCollapse,
  Form,
  getDateTimeRanges,
  Input,
  LocalSearchSelect,
  type FormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicQueryPlatformMapping,
  type OrderFinanceStatisticsPageDTO,
} from '@slt/services';
import {
  dateTypeOptions,
  flagOptions,
  GroupFieldEnum,
  markOptions,
} from './constants';
import { BatchInputQuery, type QueryFormListItem } from '@slt/biz-ui';
import dayjs from 'dayjs';
import { RadioInputGroupFormItem } from '../order/components/radioInputGroupFormItem/RadioInputGroupFormItem';
import {
  businessTypeOptions,
  logisticsNumberOptions,
  orderStatusOptions,
  skuCodeOptions,
  tagOptions,
} from '../order/orderManagement/constants';
import type { QueryFormValues } from './types';
import { OrderStatus } from '../order/orderManagement/constants';
import {
  OrderTagsInputSelectModal,
  PlatformShopTreeSelect,
} from '@/components/biz';
import { srcChannelListOptions, tradeStatusOptions } from '../order/constants';

const newSkuCodeOptions = skuCodeOptions?.filter((item) =>
  ['includeSkuCodeList', 'excludeSkuCodeList'].includes(item.value),
);

const newOrderStatusOptions = orderStatusOptions?.filter(
  (item) => item.value !== OrderStatus.Cancel,
);

const freightColumns: TableColumnType<OrderFinanceStatisticsPageDTO>[] = [
  {
    width: 'remark',
    title: '运费收入',
    dataIndex: 'postAmount',
    key: 'postAmount',
    tooltips: '订单上的运费收入+无订单的销售出库单的运费收入合计',
  },
  {
    width: 'remark',
    title: '运费成本',
    dataIndex: 'userPostAmount',
    key: 'userPostAmount',
    tooltips: '订单上的运费成本合计',
  },
];

const otherColumns: TableColumnType<OrderFinanceStatisticsPageDTO>[] = [
  {
    width: 'remark',
    title: '退买家运费收入',
    dataIndex: 'refundPostAmount',
    key: 'refundPostAmount',
  },
  {
    width: 'remark',
    title: '卖家应补',
    dataIndex: 'sellerCompensateAmount',
    key: 'sellerCompensateAmount',
  },
  {
    width: 'remark',
    title: '买家应补',
    dataIndex: 'buyerCompensateAmount',
    key: 'buyerCompensateAmount',
  },
];

/**查询维度-动态列字段 */
const groupFieldColumns: Record<
  GroupFieldEnum,
  TableColumnType<OrderFinanceStatisticsPageDTO>[]
> = {
  [GroupFieldEnum.按平台]: [
    {
      width: 'remark',
      title: '平台',
      dataIndex: 'platformTypeName',
      key: 'platformTypeName',
    },
  ],
  [GroupFieldEnum.按店铺]: [
    {
      width: 'remark',
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
    },
  ],
  [GroupFieldEnum.按日]: [
    {
      width: 'remark',
      title: '日',
      dataIndex: 'day',
      key: 'day',
    },
  ],
  [GroupFieldEnum.按月]: [
    {
      width: 'remark',
      title: '月',
      dataIndex: 'month',
      key: 'month',
    },
  ],
  [GroupFieldEnum.按商品]: [
    {
      width: 'remark',
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      width: 'remark',
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
  ],
  [GroupFieldEnum.按规格]: [
    {
      width: 'remark',
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      width: 'remark',
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
  ],
  [GroupFieldEnum.按仓库]: [
    {
      width: 'remark',
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
  ],
};

export const getColumns = (obj: {
  groupFieldList: GroupFieldEnum[];
}): TableColumnType<OrderFinanceStatisticsPageDTO>[] => {
  const { groupFieldList } = obj;

  const dynamicColumns: TableColumnType<OrderFinanceStatisticsPageDTO>[] =
    groupFieldList?.flatMap((item) => groupFieldColumns[item] || []) || [];

  return [
    ...dynamicColumns,
    {
      width: 'remark',
      title: '销售订单数',
      dataIndex: 'saleOrderNum',
      key: 'saleOrderNum',
      tooltips: (
        <>
          内部订单单量（含无订单的已确认的销售出库单量）
          <br />
          含普通类型、供销类型、代销类型、分销类型
        </>
      ),
    },
    {
      width: 'remark',
      title: '订单商品数量',
      dataIndex: 'saleGoodsPackageNum',
      key: 'saleGoodsPackageNum',
      tooltips: '所有订单+无订单的已确认的销售出库单中商品数量合计',
    },
    {
      width: 'remark',
      title: '订单金额',
      dataIndex: 'amount',
      key: 'amount',
      tooltips:
        '订单商家实收金额合计+无订单的已确认的销售出库单上的折后金额+买家运费收入',
    },
    {
      width: 'remark',
      title: '订单成本',
      dataIndex: 'costAmount',
      key: 'costAmount',
      tooltips: '自发成本+代发成本',
    },
    {
      width: 'remark',
      title: '订单毛利',
      dataIndex: 'profitAmount',
      key: 'profitAmount',
      tooltips: '订单销售金额-订单成本',
    },
    {
      width: 'remark',
      title: '自发订单量',
      dataIndex: 'selfOrderNum',
      key: 'selfOrderNum',
      tooltips: '普通类型+供销类型的订单量+无订单的已确认的销售出库单量合计',
    },
    {
      width: 'remark',
      title: '自发商品数量',
      dataIndex: 'selfGoodsPackageNum',
      key: 'selfGoodsPackageNum',
      tooltips:
        '普通类型+供销类型的订单+无订单的已确认的销售出库单上的商品数量合计',
    },
    {
      width: 'remark',
      title: '自发订单金额',
      dataIndex: 'selfAmount',
      key: 'selfAmount',
      tooltips:
        '普通类型+供销类型的订单上的销售金额+无订单的已确认的销售出库单上的折后销售金额合计',
    },
    {
      width: 'remark',
      title: '自发成本（预估）',
      dataIndex: 'selfCostAmount',
      key: 'selfCostAmount',
      tooltips:
        '自发商品数量*商品固定成本价（组合品以组合品数量*组合品的固定成本）',
    },
    {
      width: 'remark',
      title: '代发订单量',
      dataIndex: 'proxyOrderNum',
      key: 'proxyOrderNum',
      tooltips: '分销+代销类型的订单量',
    },
    {
      width: 'remark',
      title: '代发商品数量',
      dataIndex: 'proxyGoodsPackageNum',
      key: 'proxyGoodsPackageNum',
      tooltips: '分销+代销类型的订单',
    },
    {
      width: 'remark',
      title: '代发订单金额',
      dataIndex: 'proxyAmount',
      key: 'proxyAmount',
      tooltips: '系统内业务类型为代销及分销类型的订单上的销售金额',
    },
    {
      width: 'remark',
      title: '代发成本（预估）',
      dataIndex: 'proxyCostAmount',
      key: 'proxyCostAmount',
      tooltips:
        '代发商品数量*订单上的分销结算价（商品采购金额合计，不含运费成本',
    },
    {
      width: 'remark',
      title: '实发单量',
      dataIndex: 'deliverySaleOrderNum',
      key: 'deliverySaleOrderNum',
      tooltips: (
        <>
          经由书链通发货的订单量
          <br />
          按照指定条件查询出的所有订单对应的销售出库单量+无订单的已确认的销售出库单量
        </>
      ),
    },
    {
      width: 'remark',
      title: '实发商品数量',
      dataIndex: 'deliveryGoodsPackageNum',
      key: 'deliveryGoodsPackageNum',
      tooltips: (
        <>
          经由书链通发货的商品数量（含无订单的已确认的销售出库单中的商品数量）
          <br />
          按照指定条件查询出的所有订单对应的销售出库单+无订单的已确认的销售出库单中的商品数量合计
        </>
      ),
    },
    {
      width: 'remark',
      title: '发货金额',
      dataIndex: 'deliveryAmount',
      key: 'deliveryAmount',
      tooltips:
        '按照指定条件查询出的所有订单对应的销售出库单+无订单的已确认的销售出库单上的单据金额合计',
    },
    {
      width: 'remark',
      title: '实际发货成本',
      dataIndex: 'deliveryCostAmount',
      key: 'deliveryCostAmount',
      tooltips:
        '发货数量*销售出库单上的成本价（销售出库单如果有生成失败的需要前置处理）',
    },
    {
      width: 'remark',
      title: '售后订单数',
      dataIndex: 'afterSaleOrderNum',
      key: 'afterSaleOrderNum',
      tooltips: '按照指定条件查询出的订单对应的已确认状态的售后单的数量',
    },
    {
      width: 'remark',
      title: '售后商品数量',
      dataIndex: 'afterSaleGoodsPackageNum',
      key: 'afterSaleGoodsPackageNum',
      tooltips: '按照指定条件查询出的订单对应的已确认状态的售后单里的商品数量',
    },
    {
      width: 'remark',
      title: '售后退货金额',
      dataIndex: 'refundAmount',
      key: 'refundAmount',
      tooltips: '售后的应退金额=售后金额合计+卖家应补+退运费收入-买家应补',
    },
    ...(!groupFieldList.includes(GroupFieldEnum.按商品) &&
    !groupFieldList.includes(GroupFieldEnum.按规格)
      ? otherColumns
      : []),
    {
      width: 'remark',
      title: '实际退货数量',
      dataIndex: 'actualRefundNum',
      key: 'actualRefundNum',
      tooltips:
        '按照指定条件查询出的订单对应的已收货状态的售后单里生成的销售退货单里的商品退货数量',
    },
    {
      width: 'remark',
      title: '实际退货金额',
      dataIndex: 'actualRefundAmount',
      key: 'actualRefundAmount',
      tooltips: '本次统计出来的售后单的实际退货金额',
    },
    {
      width: 'remark',
      title: '自发订单售后量',
      dataIndex: 'selfAfterSaleOrderNum',
      key: 'selfAfterSaleOrderNum',
      tooltips:
        '按照指定条件查询出的订单对应的已确认状态的售后单中供销和普通类型的售后单的数量',
    },
    {
      width: 'remark',
      title: '代发订单售后量',
      dataIndex: 'proxyAfterSaleOrderNum',
      key: 'proxyAfterSaleOrderNum',
      tooltips:
        '按照指定条件查询出的订单对应的已确认状态的售后单中分销和代销类型的售后单的数量',
    },
    {
      width: 'remark',
      title: '净订单数',
      dataIndex: 'actualSaleOrderNum',
      key: 'actualSaleOrderNum',
      tooltips: '销售订单单数-售后单数',
    },
    {
      width: 'remark',
      title: '净商品量',
      dataIndex: 'actualSaleGoodsPackageNum',
      key: 'actualSaleGoodsPackageNum',
      tooltips: '销售商品数量-退货商品数量',
    },
    {
      width: 'remark',
      title: '净订单金额',
      dataIndex: 'actualAmount',
      key: 'actualAmount',
      tooltips: '销售金额-退货金额',
    },
    // {
    //   width: 'remark',
    //   title: '优惠金额',
    //   dataIndex: 'discountAmount',
    //   key: 'discountAmount',
    //   tooltips: '订单店铺优惠合计+无订单的销售出库单的优惠分摊金额合计',
    // },
    ...(!groupFieldList.includes(GroupFieldEnum.按商品) &&
    !groupFieldList.includes(GroupFieldEnum.按规格)
      ? freightColumns
      : []),
  ];
};

export const getSearchColumns = (props: {
  form: FormInstance<QueryFormValues>;
}): QueryFormListItem[] => {
  const { form } = props;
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
      type: 'batchInput',
      formItemProps: {
        label: '销售出库单号',
        name: 'saleOrderBillNoList',
      },
      fieldProps: {
        placeholder: '请输入销售出库单号',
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
      key: 'orderStatusList',
      renderFormItem: () => {
        return (
          <CustomCollapse title="订单状态">
            <Form.Item
              label=""
              name="orderStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group
                className="w-full flex-col gap-xxs"
                options={newOrderStatusOptions}
              />
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      key: 'goodsInfo',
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
                options={newSkuCodeOptions}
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
              label="商品名称"
              name="goodsName"
              wrapperCol={{ span: 24 }}
            >
              <Input placeholder="请输入" />
            </Form.Item>
            <Form.Item
              label="是否组合商品"
              name="bomFlag"
              valuePropName="checked"
              wrapperCol={{ span: 24 }}
            >
              <LocalSearchSelect placeholder="请选择" options={flagOptions} />
            </Form.Item>
          </CustomCollapse>
        );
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
        fieldNames: {
          label: 'desc',
          value: 'value',
        },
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
    {
      type: 'localSearchSelect',
      key: 'mallOrderStatusList',
      formItemProps: {
        label: '线上交易状态',
        name: 'mallOrderStatusList',
      },
      fieldProps: {
        options: tradeStatusOptions,
        mode: 'multiple',
        maxTagCount: 1,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'supplierSelect',
      key: 'supplierIdList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
    },
    {
      type: 'clientSelect',
      key: 'distributorIdList',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
      formItemProps: {
        label: '分销商',
        name: 'distributorIdList',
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
      type: 'localSearchSelect',
      key: 'tagType',
      formItemProps: {
        label: '标记',
        name: 'markList',
      },
      fieldProps: {
        options: markOptions,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'warehouseSelect',
      formItemProps: {
        label: '发货仓库',
        name: 'warehouseIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
        },
      },
    },
    {
      key: 'splitFlag',
      type: 'checkbox',
      formItemProps: {
        label: '',
        name: 'splitFlag',
        valuePropName: 'checked',
      },
      fieldProps: {
        children: <span>拆分订单</span>,
      },
    },
    {
      type: 'checkbox',
      key: 'mergeFlag',
      formItemProps: {
        label: '',
        name: 'mergeFlag',
        valuePropName: 'checked',
      },
      fieldProps: {
        children: <span>合并订单</span>,
      },
    },
  ];
};
