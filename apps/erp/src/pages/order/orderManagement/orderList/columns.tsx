import { isNil } from 'lodash-es';
import {
  FlagCheckboxGroup,
  OrderTagsInputSelectModal,
  PlatformShopTreeSelect,
  SupplierSelect,
  TextItemEdit,
} from '@/components/biz';
import type {
  CheckboxChangeEvent,
  FormInstance,
  TableColumnType,
} from '@slt/base-ui';
import {
  Checkbox,
  ColumnWidth,
  CustomCollapse,
  FlagFilled,
  Flex,
  Form,
  GoodsImage,
  Input,
  InputNumber,
  inputNumberProps,
  LocalSearchSelect,
  Space,
  SysTooltip,
  Tag,
  Tooltip,
  TypographyV2,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import {
  basicQueryPlatformMapping,
  basicSupplierMerchantSelectInput,
  basicWarehouseSelectList,
  cloudWarehouseDockingOwnerSelectInput,
  omsOrderModifyLogistics,
  omsOrderModifyWarehouse,
  type BatchOperationResultVO,
  type OmsSaleOrderEnumsDTO,
  type OrderLayoutInfoDTO,
  type SaleOrderPageDTO,
} from '@slt/services';
import { OrderDetails } from '../../../orderDetails/OrderDetails';
import { OrderMarkTag } from '../../components/orderMarkTag/OrderMarkTag';
import { OrderTag } from '../../components/orderTag/OrderTag';
import {
  BusinessType,
  GenBillStatusType,
  OrderStatus,
  OrderStatusColor,
  businessTypeOptions,
  commonStyle,
  dateTypeOptions,
  deliveryMethodOptions,
  flagColorOptions,
  flagOptions,
  inspectionStatusOptions,
  lineNode,
  logisticsNumberOptions,
  orderStatusOptions,
  otherOptions,
  platformDeliveryStatusOptions,
  printStatusOptions,
  remarkOptions,
  shopIdOptions,
  shopeCodeOptions,
  skuCodeOptions,
  tagOptions,
  talentTypeOptions,
  weighStatusOptions,
} from '../constants';
import { LeftDeliveryTimeTag } from './components/leftDeliveryTimeTag/LeftDeliveryTimeTag';
import {
  BatchInputQuery,
  batchOperationConfirm,
  type QueryFormListItem,
} from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import { EditWarehouseSingle } from './components/editWarehouseSingle/EditWarehouseSingle';
import { OrderReceiverInfoSimple } from '@/components/biz/orderReceiverInfo/OrderReceiverInfoSimple';
import { SetGoodsDisplayStyle } from './components/setGoodsDisplayStyle/SetGoodsDisplayStyle';
import { GoodsInfoDetail } from './components/goodsInfoDetail/GoodsInfoDetail';
import { EditExpressSingle } from './components/editExpressSingle/EditExpressSingle';
import { LogisticsDetailDrawer } from '@/components/biz/logisticsDetailDrawer/LogisticsDetailDrawer';
import dayjs from 'dayjs';
import { RadioInputGroupFormItem } from '../../components/radioInputGroupFormItem/RadioInputGroupFormItem';
import type { QueryFormValues } from '../types';
import { ReceiverInfoFormItem } from '../../components/receiverInfoFormItem/ReceiverInfoFormItem';
import { enumToOptions, TimeoutPeriodOptions } from '@slt/utils';
import { BuyerSellerRemarkFormItem } from '../../components/buyerSellerRemarkFormItem/BuyerSellerRemarkFormItem';
import { srcChannelListOptions, tradeStatusOptions } from '../../constants';
import { SupplierDistributorRemarkDetail } from './components/supplierDistributorRemark/SupplierDistributorRemarkDetail';

export const getColumns = (props: {
  /**页面左右布局时,主表显示商品明细信息 */
  isLayoutLeftRight: boolean;
  orderLayoutInfo?: OrderLayoutInfoDTO;
  onReload?: () => void;
  handleEditDeliveryMethod?: (
    params: CommonRecord,
    record: SaleOrderPageDTO,
  ) => Promise<boolean>;
}): TableColumnType<SaleOrderPageDTO>[] => {
  const {
    isLayoutLeftRight = false,
    orderLayoutInfo,
    onReload,
    handleEditDeliveryMethod,
  } = props;

  return [
    {
      width: ColumnWidth.Action,
      title: '标记',
      dataIndex: 'orderMark',
      key: 'orderMark',
      render: (value, record) => {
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
      render: (value: string) => <OrderTag orderTag={value} />,
    },
    {
      width: ColumnWidth.Action,
      title: '商品信息',
      dataIndex: 'goodsInfo',
      key: 'goodsInfo',
      needExport: false,
      hidden: !isLayoutLeftRight,
      titleRender: (title) => {
        return (
          <Flex justify="space-between">
            <span>{title}</span>
            <SetGoodsDisplayStyle
              saleOrderGoodsDisplayType={
                orderLayoutInfo?.saleOrderGoodsDisplayType
              }
            />
          </Flex>
        );
      },
      render: (_, record) => {
        const { id, saleOrderDetailVoList } = record;
        return (
          <GoodsInfoDetail saleOrderId={id} goodsList={saleOrderDetailVoList} />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'id',
      key: 'id',
      render: (value: string) => {
        return value ? (
          <OrderDetails saleOrderId={value} text={value} copyable />
        ) : null;
      },
      batchCopy: true,
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      render: (value) => {
        return value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : null;
      },
      batchCopy: true,
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
      render: (value) => {
        return value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : null;
      },
      batchCopy: true,
      sort: true,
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
      title: '异常说明',
      dataIndex: 'exceptionDesc',
      key: 'exceptionDesc',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '平台类型',
      dataIndex: 'platformTypeCaption',
      key: 'platformTypeCaption',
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
      width: ColumnWidth.Action,
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
      sort: true,
      render: (_, record) => {
        const { id, warehouseName, warehouseId, orderStatus, businessType } =
          record;

        if (
          [
            OrderStatus.Delivering,
            OrderStatus.Delivered,
            OrderStatus.ProcessingPayment,
          ].includes(orderStatus)
        ) {
          return (
            <TypographyV2.Text ellipsis>
              {warehouseName || '-'}
            </TypographyV2.Text>
          );
        } else {
          /**普通、供销订单 */
          if (
            [
              BusinessType.普通订单,
              BusinessType.换货订单,
              BusinessType.补发订单,
              BusinessType.线下订单,
              BusinessType.普通订单供销订单,
              BusinessType.换货订单供销订单,
              BusinessType.补发订单供销订单,
              BusinessType.线下订单供销订单,
            ].includes(businessType)
          ) {
            return (
              <EditWarehouseSingle warehouseName={warehouseName} orderId={id} />
            );
          } else {
            return (
              <TextItemEdit
                value={
                  warehouseName && warehouseId
                    ? { label: warehouseName, value: warehouseId }
                    : undefined
                }
                labelInValue
                request={omsOrderModifyWarehouse}
                extraParams={{
                  saleOrderIdList: [id],
                  modifyType: 2,
                  orderRangeType: 1,
                }}
                configForm={{
                  type: 'warehouseSelect',
                  fieldProps: {
                    request: basicWarehouseSelectList,
                    params: {
                      permission: false,
                    },
                    fieldNames: {
                      label: 'warehouseName',
                      value: 'id',
                    },
                    searchKey: 'warehouseName',
                  },
                  formItemProps: {
                    name: 'warehouseId',
                    rules: [{ required: true, message: '请选择仓库' }],
                  },
                }}
                needMsgTip={false}
                onOk={(response) => {
                  batchOperationConfirm({
                    response:
                      response as NetQueryDataType<BatchOperationResultVO>,
                    tableId: '1747636790',
                    optName: '操作结果',
                    reload: () => onReload?.(),
                    getTableColumns: () => [
                      {
                        title: '订单号',
                        key: 'key',
                        dataIndex: 'key',
                        width: '40%',
                      },
                      {
                        title: '失败原因',
                        key: 'failReason',
                        dataIndex: 'failReason',
                        width: '50%',
                      },
                    ],
                  });
                }}
                authId="2073"
              />
            );
          }
        }
      },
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
      render: (_, record) => {
        const { deliveryMethod, deliveryMethCaption, orderStatus } = record;
        return (
          <TextItemEdit
            value={
              deliveryMethCaption && deliveryMethod
                ? { label: deliveryMethCaption, value: deliveryMethod }
                : undefined
            }
            isEditAble={
              ![OrderStatus.Delivered, OrderStatus.ProcessingPayment].includes(
                orderStatus,
              )
            }
            labelInValue
            request={omsOrderModifyLogistics}
            configForm={{
              type: 'localSearchSelect',
              fieldProps: {
                options: deliveryMethodOptions,
                fieldNames: {
                  label: 'label',
                  value: 'value',
                },
              },
              formItemProps: {
                name: 'deliveryMethod',
                rules: [{ required: true, message: '请选择配送方式' }],
              },
            }}
            customSave={(values) =>
              handleEditDeliveryMethod
                ? handleEditDeliveryMethod?.(values, record)
                : Promise.resolve(false)
            }
            authId="2073"
          />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
      sort: true,
      render: (_, record) => {
        const { id, orderStatus, logisticsName, deliveryLogisticsName } =
          record;
        let logisticName = logisticsName;
        if ((orderStatus as OrderStatus) === OrderStatus.Delivered) {
          logisticName = deliveryLogisticsName;
        }

        return (
          <EditExpressSingle
            authId="2073"
            orderId={id}
            logisticName={logisticName}
            editable={
              ![OrderStatus.Delivered, OrderStatus.ProcessingPayment].includes(
                orderStatus,
              )
            }
            onReload={onReload}
          />
        );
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
      title: '系统备注',
      dataIndex: 'remark',
      key: 'remark',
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
        return sellerFlagKv?.key || value ? (
          <Flex gap={2} className="w-full">
            {/**无旗帜不显示 */}
            {sellerFlagKv?.key ? (
              <FlagFilled
                className="text-[20px]"
                style={{ color: sellerFlagKv?.value }}
              />
            ) : null}
            {value ? (
              <TypographyV2.Text title={value}>{value}</TypographyV2.Text>
            ) : null}
          </Flex>
        ) : (
          '-'
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '供分销备注',
      dataIndex: 'supplierDistributorRemark',
      key: 'supplierDistributorRemark',
      needExport: false,
      render: (value: string, record) => {
        const { id, businessType, tenantMarkPic, tenantMarkContent } = record;
        return (
          <SupplierDistributorRemarkDetail
            saleOrderId={id}
            businessType={businessType}
            tenantMarkPic={tenantMarkPic}
            tenantMarkContent={tenantMarkContent}
          />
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
        const { leftDeliveryTime, deadlineDeliveryFlag, orderStatus } = record;
        return ![OrderStatus.Delivered, OrderStatus.Cancel].includes(
          orderStatus,
        ) ? (
          <LeftDeliveryTimeTag
            leftDeliveryTime={leftDeliveryTime}
            deadlineDeliveryFlag={deadlineDeliveryFlag}
          />
        ) : null;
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
      width: ColumnWidth.Action,
      title: '收件人',
      dataIndex: 'receiverInfo',
      key: 'receiverInfo',
      needExport: false,
      hidden: !isLayoutLeftRight,
      render: (_, record) => {
        const {
          id,
          mallOrderId,
          plainOrderFlag,
          receiverName,
          receiverMobile,
          receiverTel,
          province,
          city,
          area,
          town,
          receiverAddress,
          lastAddressId,
        } = record || {};
        const OrderReceiverInfoProps = {
          isPlaintext: !!plainOrderFlag,
          mallOrderId,
          orderId: id,
          receiverInfo: {
            receiverName,
            receiverMobile,
            receiverTel,
            province,
            city,
            area,
            town,
            receiverAddress,
            lastAddressId,
          },
          isPlaintextDesensitization: true,
          afterEditCallback: onReload,
        };

        return (
          <OrderReceiverInfoSimple
            type="order"
            authId="2073"
            {...OrderReceiverInfoProps}
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '运费收入',
      dataIndex: 'postAmount',
      key: 'postAmount',
      tooltips: '消费者或客户支付的运费金额',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺优惠',
      dataIndex: 'shopDiscountAmount',
      key: 'shopDiscountAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '平台优惠',
      dataIndex: 'platformDiscountAmount',
      key: 'platformDiscountAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家实付',
      dataIndex: 'payAmount',
      key: 'payAmount',
      sort: true,
      tooltips:
        '买家实际支付的金额，不包含平台优惠。买家实付=商家实收-平台优惠（不包含退款成功和线上发货自动终止的明细）',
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
      title: '原始买家实付',
      dataIndex: 'originalPayAmount',
      key: 'originalPayAmount',
      sort: true,
      tooltips: '买家实际支付的金额，不包含平台优惠',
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
      title: '采购货款',
      dataIndex: 'purchaseRealPayAmount',
      key: 'purchaseRealPayAmount',
      tooltips: '分销订单需要向供应商支付的商品货款',
      sort: true,
      render: (_, record) => {
        return record?.saleOrderFinanceVO?.purchaseRealPayAmount;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '运费成本',
      dataIndex: 'userPostAmount',
      key: 'userPostAmount',
      sort: true,
      tooltips: '需要向供应商或者物流公司支付的运费金额',
      render: (_, record) => {
        const { saleOrderFinanceVO } = record || {};
        return saleOrderFinanceVO?.userPostAmount;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '采购金额',
      dataIndex: 'purchasePayAmount',
      key: 'purchasePayAmount',
      sort: true,
      tooltips: '分销订单需要向供应商支付的货款和运费总金额',
      render: (_, record) => {
        return record?.saleOrderFinanceVO?.purchasePayAmount;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      width: ColumnWidth.Remark,
      title: '客户',
      dataIndex: 'distributorName',
      key: 'distributorName',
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
      width: ColumnWidth.Remark,
      title: '打印状态',
      dataIndex: 'printStatusCaption',
      key: 'printStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Time,
      title: '打印时间',
      dataIndex: 'printTime',
      key: 'printTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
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
      title: '预估重量（kg）',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      sort: true,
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
      title: '生成出库单',
      dataIndex: 'genBillStatusCaption',
      key: 'genBillStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '出库单号',
      dataIndex: 'saleOrderBillNo',
      key: 'saleOrderBillNo',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '称重状态',
      dataIndex: 'weighStatusCaption',
      key: 'weighStatusCaption',
      sort: true,
    },
    {
      width: 'time',
      title: '称重时间',
      dataIndex: 'weighTime',
      key: 'weighTime',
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
    {
      width: 'billNo',
      title: '推送单号',
      dataIndex: 'pushErpOrderNo',
      key: 'pushErpOrderNo',
      batchCopy: true,
      sort: true,
    },
    {
      width: 'time',
      title: '交易成功时间',
      dataIndex: 'tradeCompleteTime',
      key: 'tradeCompleteTime',
      sort: true,
    },
  ];
};

/** columns依赖更新后，renderFormItem引用改变导致collection的label重置为初始值*/
const otherFormListItemList = [
  {
    type: 'collection',
    key: 'tagCollection',
    settingsConfig: {
      label: '包含/排除标签',
      groupFields: tagOptions?.map((item) => item.value),
    },
    formItemProps: {
      name: 'tagType',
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
    key: 'flagCollection',
    settingsConfig: {
      label: '旗帜',
      groupFields: flagOptions?.map((item) => item.value),
    },
    formItemProps: {
      name: 'flagType',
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
];

export const getSearchColumns = (props: {
  form: FormInstance<QueryFormValues>;
  orderEnums: OmsSaleOrderEnumsDTO;
  orderStatusList?: string[];
  exceptionIdList?: string[];
  onExceptionChange: (e: CheckboxChangeEvent) => void;
  onExceptionItemChange: (list: string[]) => void;
  getOrderStatusCount: (value: number) => number;
  getExceptionCount: (id: string) => number;
}): QueryFormListItem[] => {
  const {
    form,
    orderEnums,
    orderStatusList,
    exceptionIdList,
    getOrderStatusCount,
    onExceptionChange,
    getExceptionCount,
    onExceptionItemChange,
  } = props;

  const { orderExceptionEnum = [] } = orderEnums || {};

  return [
    {
      /**日期选择框的今天、昨天、本周...，需要存储为日期变量标识*/
      type: 'input',
      formItemProps: {
        name: 'timeSpecType',
        hidden: true,
      },
    },
    {
      type: 'collection',
      key: 'dateCollection',
      formItemProps: {
        label: '日期类型',
        name: 'timeType',
      },
      settingsConfig: {
        groupFields: dateTypeOptions?.map((item) => item.value),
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
              needMinDate: true,
              allowEmpty: [true, true],
              dateVariableConfig: {
                formItemName: 'timeSpecType',
              },
            },
          };
        }),
      },
    },
    {
      type: 'batchInput',
      key: 'saleOrderIdList',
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
      key: 'extOriginalIdList',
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
      key: 'sourceExtOriginalIdList',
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
      key: 'pushErpOrderNoList',
      type: 'batchInput',
      formItemProps: {
        label: '推送单号',
        name: 'pushErpOrderNoList',
      },
      fieldProps: {
        placeholder: '请输入推送单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      key: 'logisticsNoFlag',
      settingsConfig: {
        label: '物流单号',
        groupFields: ['logisticsNoFlag', 'logisticsNoList'],
      },
      formItemProps: {
        name: 'logisticsNoFlag',
      },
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
      settingsConfig: {
        label: '买家信息',
        groupFields: ['receiverAddressValue', 'receiverInfoValue'],
      },
      formItemProps: {
        name: 'receiverInfoType',
      },
      renderFormItem: () => {
        return <ReceiverInfoFormItem form={form} />;
      },
    },
    {
      key: 'orderStatusList',
      settingsConfig: {
        label: '订单状态',
        groupFields: ['orderStatusList', 'exceptionIdList'],
      },
      formItemProps: {
        name: 'orderStatusList',
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="订单状态">
            <Form.Item
              label=""
              name="orderStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {orderStatusOptions.map((item) => {
                  const orderStatusCount = getOrderStatusCount(item.value);
                  const orderStatusCountNode =
                    orderStatusCount > 0 ? (
                      <span className="text-error"> ({orderStatusCount})</span>
                    ) : null;

                  /**异常 */
                  const isException = item.value === OrderStatus.Exception;
                  return isException ? (
                    <CustomCollapse
                      title={
                        <Checkbox
                          key={item.value}
                          value={item.value}
                          className="flex-1 px-xxs"
                          onChange={onExceptionChange}
                        >
                          {item.label}
                          {orderStatusCountNode}
                        </Checkbox>
                      }
                      className="!mb-0"
                      contentClassName="!pt-0"
                      key={item.value}
                      defaultExpand={false}
                    >
                      {orderExceptionEnum?.length ? (
                        <Form.Item
                          label=""
                          name="exceptionIdList"
                          style={{ marginBottom: 0, marginLeft: 16 }}
                          wrapperCol={{ span: 24 }}
                        >
                          <Checkbox.Group
                            className="w-full flex-col gap-xxs"
                            onChange={onExceptionItemChange}
                          >
                            {orderExceptionEnum?.map((item) => {
                              const exceptionCount = getExceptionCount(
                                item.value,
                              );
                              return (
                                <Checkbox
                                  key={item.value}
                                  value={item.value}
                                  className={`px-xxs ${exceptionIdList?.includes(item.value) ? 'bg-primary-bg' : ''}`}
                                >
                                  {item.key}
                                  {exceptionCount > 0 ? (
                                    <span className="text-error">
                                      {' '}
                                      ({exceptionCount})
                                    </span>
                                  ) : null}
                                </Checkbox>
                              );
                            })}
                          </Checkbox.Group>
                        </Form.Item>
                      ) : null}
                    </CustomCollapse>
                  ) : (
                    <Checkbox
                      key={item.value}
                      value={item.value}
                      className={`px-xxs ${orderStatusList?.includes(item.value) ? 'bg-primary-bg' : ''}`}
                    >
                      {item.label}
                      {orderStatusCountNode}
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
        return (
          <PlatformShopTreeSelect
            showShopSelectModal
            maxTagCount={1}
            labelInValue
          />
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
        mode: 'multiple',
        maxTagCount: 1,
        fieldNames: {
          label: 'desc',
        },
      },
    },
    {
      key: 'supplierIdList',
      type: 'supplierTableSelect',
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'distributorIdList',
      type: 'clientTableSelect',
      formItemProps: {
        label: '分销商',
        name: 'distributorIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'deliveryMethod',
      formItemProps: {
        label: '配送方式',
        name: 'deliveryMethod',
      },
      fieldProps: {
        options: deliveryMethodOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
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
      key: 'buyerSellerInfo',
      settingsConfig: {
        label: '买家留言&卖家备注',
        groupFields: [
          'wordsFlag',
          'buyerWordsFlag',
          'buyerWords',
          'sellerWordsFlag',
          'sellerWords',
        ],
      },
      formItemProps: {
        name: 'wordsFlag',
      },
      renderFormItem: () => {
        return <BuyerSellerRemarkFormItem form={form} />;
      },
    },
    ...otherFormListItemList,
    {
      key: 'remarkFlag',
      settingsConfig: {
        label: '系统备注',
        groupFields: ['remarkFlag', 'remark'],
      },
      formItemProps: {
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
      key: 'goodsInfo',
      settingsConfig: {
        label: '商品信息',
        groupFields: [
          'skuCodeValue',
          'goodsName',
          'goodsRemarks',
          'packageNumMin',
          'packageNumMax',
          'categoryNumMin',
          'categoryNumMax',
          'weightMin',
          'weightMax',
          'goodsSupplierList',
        ],
      },
      formItemProps: {
        name: 'skuCodeType',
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
              label="商品名称"
              name="goodsName"
              wrapperCol={{ span: 24 }}
            >
              <Input placeholder="请输入" />
            </Form.Item>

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
            <Form.Item
              label={
                <SysTooltip title="【商品-商品信息】中的供应商">
                  商品供应商
                </SysTooltip>
              }
              name="goodsSupplierList"
            >
              <SupplierSelect
                placeholder="请选择"
                mode="multiple"
                maxTagCount="responsive"
                request={basicSupplierMerchantSelectInput}
                params={{
                  enable: 1,
                }}
              />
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
    {
      type: 'collection',
      key: 'platformShopCodeListCollection',
      settingsConfig: {
        label: '店铺规格编码/商品编码',
        groupFields: shopeCodeOptions?.map((item) => item.value),
      },
      formItemProps: {
        name: 'shopCodeType',
      },
      fieldProps: {
        nameOptions: shopeCodeOptions?.map((item) => {
          return {
            type: 'batchInput',
            key: item.key,
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          };
        }),
      },
    },
    {
      type: 'collection',
      key: 'platformGoodsIdListCollection',
      settingsConfig: {
        label: '店铺商品ID/规格ID',
        groupFields: shopIdOptions?.map((item) => item.value),
      },
      formItemProps: {
        name: 'shopIdType',
      },
      fieldProps: {
        nameOptions: shopIdOptions?.map((item) => {
          return {
            type: 'batchInput',
            key: item.key,
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          };
        }),
      },
    },
    {
      type: 'rangeInputNumber',
      key: 'sellerActualReceiveAmount',
      formItemProps: {
        label: '商家实收',
        name: 'sellerActualReceiveAmount',
      },
      settingsConfig: {
        groupFields: [
          'sellerActualReceiveAmount',
          'sellerActualReceiveAmountMin',
          'sellerActualReceiveAmountMax',
        ],
      },
      fieldProps: {
        placeholder: '请输入',
        fieldNames: {
          start: 'sellerActualReceiveAmountMin',
          end: 'sellerActualReceiveAmountMax',
        },
        startInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.price,
        },
        endInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.price,
        },
      },
    },
    {
      type: 'rangeInputNumber',
      key: 'postAmount',
      formItemProps: {
        label: '运费收入',
        name: 'postAmount',
      },
      settingsConfig: {
        groupFields: ['postAmount', 'postAmountMin', 'postAmountMax'],
      },
      fieldProps: {
        placeholder: '请输入',
        fieldNames: {
          start: 'postAmountMin',
          end: 'postAmountMax',
        },
        startInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.price,
        },
        endInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.price,
        },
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
      type: 'localSearchSelect',
      key: 'platformDeliveryStatusList',
      formItemProps: {
        label: '同步发货状态',
        name: 'platformDeliveryStatusList',
      },
      fieldProps: {
        options: platformDeliveryStatusOptions,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'genBillStatusList',
      formItemProps: {
        label: '生成出库单',
        name: 'genBillStatusList',
      },
      fieldProps: {
        options: enumToOptions(GenBillStatusType),
        mode: 'multiple',
        maxTagCount: 1,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'localSearchSelect',
      key: 'weighStatus',
      formItemProps: {
        label: '称重状态',
        name: 'weighStatus',
      },
      fieldProps: {
        options: weighStatusOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
    },
    {
      type: 'rangeInputNumber',
      key: 'weighWeight',
      formItemProps: {
        label: '称重重量',
        name: 'weighWeight',
      },
      settingsConfig: {
        groupFields: ['weighWeight', 'weighWeightMin', 'weighWeightMax'],
      },
      fieldProps: {
        placeholder: '请输入',
        fieldNames: {
          start: 'weighWeightMin',
          end: 'weighWeightMax',
        },
        startInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.fourDecimalsWeight,
        },
        endInputProps: {
          controls: true,
          min: 0,
          ...inputNumberProps.fourDecimalsWeight,
        },
      },
    },
    {
      key: 'otherStatusList',
      settingsConfig: {
        label: '其他',
        groupFields: ['otherStatusList'],
      },
      formItemProps: {
        name: 'otherStatusList',
        style: { marginBottom: 0 },
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="其他" className="pb-xs">
            <Form.Item
              label=""
              name="otherStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {otherOptions.map((item) => {
                  return (
                    <Checkbox
                      key={item.value}
                      value={item.value}
                      className="px-xxs"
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
      type: 'collection',
      key: 'talentInfoCollection',
      settingsConfig: {
        groupFields: talentTypeOptions?.map((item) => item.value),
      },
      formItemProps: {
        label: '达人信息',
        name: 'talentType',
      },
      fieldProps: {
        nameOptions: talentTypeOptions?.map((item) => {
          return {
            type: 'batchInput',
            key: item.key,
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          };
        }),
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'postAmount',
    needDecimals: 2,
  },
  {
    key: 'shopDiscountAmount',
    needDecimals: 2,
  },
  {
    key: 'platformDiscountAmount',
    needDecimals: 2,
  },
  {
    key: 'payAmount',
    needDecimals: 2,
  },
  {
    key: 'sellerActualReceiveAmount',
    needDecimals: 2,
  },
  {
    key: 'originalPayAmount',
    needDecimals: 2,
  },
  {
    key: 'originalSarAmount',
    needDecimals: 2,
  },
  {
    key: 'purchaseRealPayAmount',
    needDecimals: 2,
  },
  {
    key: 'userPostAmount',
    needDecimals: 2,
  },
  {
    key: 'purchasePayAmount',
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
  {
    label: '店铺规格编码',
    fieldName: 'platformSkuCodeList',
  },
  {
    label: '店铺商品编码',
    fieldName: 'platformGoodsCodeList',
  },
  {
    label: '店铺商品ID',
    fieldName: 'platformGoodsIdList',
  },
  {
    label: '店铺规格ID',
    fieldName: 'platformSkuIdList',
  },
];
