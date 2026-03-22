import dayjs from 'dayjs';
import { PlatformShopTreeSelect, TextItemEdit } from '@/components/biz';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import { OrderTag } from '@/pages/order/components/orderTag/OrderTag';
import type { TableColumnType, IOption } from '@slt/base-ui';
import {
  Checkbox,
  ColumnWidth,
  CustomCollapse,
  Flex,
  Form,
  getDateTimeRanges,
  GoodsImage,
  inputNumberProps,
  msgWarn,
  Space,
  Tag,
  TypographyV2,
} from '@slt/base-ui';
import {
  omsAfterSalesUpdateLogistics,
  omsAfterSalesUpdateReason,
  omsAfterSalesUpdateRemark,
  omsAfterSalesUpdateType,
  omsAfterSalesUpdateWarehouse,
  omsAfterSalesUpdateDetailBuyerRefundAmount,
  omsAfterSalesUpdateDetailPostAmount,
  type AfterSaleOrderDetailDTO,
  type OmsAfterSaleMapListSelectInputVO,
  AfterSaleViewModeEnum,
  cloudWarehouseDockingOwnerSelectInput,
} from '@slt/services';
import {
  AfterSalesBusinessTypeView,
  AfterSalesBusinessType,
  BillTypeEnum,
  enumToOptions,
  maxInputDecimal,
  SupplierAfterSaleStatusEnum,
  SupplierRefundStatusEnum,
  PushCloudWarehouseStatus,
  TimeoutPeriodOptions,
  OrderBillBusinessTypeView,
} from '@slt/utils';
import { OrderDetails } from '../../orderDetails/OrderDetails';
import { OrderDetails as AfterSaleDetails } from '../afterSaleOrderDetail/OrderDetails';
import { ReturnedStatus } from '../afterSaleOrderDetail/type';
import {
  SupplierAfterSaleReturnStatusColor,
  SupplierAfterSaleStatusColor,
} from './types';
import { AfterSalesBusinessTypeColor } from '../types';
import { AfterSaleOrderPermission } from '../permission';
import {
  AfterSaleStatusTypeColor,
  type AfterSaleStatusType,
} from './constants';
import { AfterSaleBillStatusEnum } from '../types';
import { AfterSaleRemarkAttachment } from '../components/supplierDistributionAttachment';
import { getIsOnlineOrder } from '../constants';
import { LogisticsDetailDrawer } from '@/components/biz/logisticsDetailDrawer/LogisticsDetailDrawer';
import { BillNoRenderer } from './components/billColumnsRender';
import {
  afterSaleBillNoOptions,
  billNoSearchOptions,
  createReturnBillsStatus,
  dateTypeOptions,
  logisticsNumberOptions,
  receiverInfoOptions,
  returnGoodsStatusOptions,
  submitSupplierOptions,
} from './constants';

import { canExchangeAfterSaleType } from '../utils';
import type { NetQueryDataType } from '@slt/net-query';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
export const getColumns = (props: {
  onReload: () => void;
  dataEnum?: OmsAfterSaleMapListSelectInputVO;
  editAuthAble: boolean;
  openBillDetailTabByBillType: (
    id: string,
    billType: BillTypeEnum | string,
  ) => void;
  updateWarehouse: (data: {
    afterSaleOrderIdList?: string[];
    refundWarehouseId?: string;
  }) => Promise<NetQueryDataType<any>>;
}): TableColumnType<AfterSaleOrderDetailDTO>[] => {
  const { onReload, dataEnum, editAuthAble, updateWarehouse } = props;

  return [
    {
      width: ColumnWidth.Action,
      title: '标记',
      dataIndex: 'orderMark',
      key: 'orderMark',
      render: (_, record) => (
        <OrderMarkTag orderMarkList={record.orderMarkList} />
      ),
    },
    {
      width: ColumnWidth.Action,
      title: '售后订单号',
      dataIndex: 'id',
      key: 'id',
      render: (_, record) => {
        return record.id ? (
          <AfterSaleDetails saleOrderId={record.id} text={record.id} copyable />
        ) : null;
      },
      batchCopy: true,
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'saleOrderId',
      key: 'saleOrderId',
      render: (value, record) => {
        return value ? (
          <OrderDetails
            saleOrderId={record.saleOrderId!}
            text={`${value}`}
            copyable
          />
        ) : null;
      },
      batchCopy: true,
      sort: true,
    },
    {
      width: 'time',
      title: '剩余处理时间',
      dataIndex: 'leftProcessTime',
      key: 'leftProcessTime',
      sort: true,
      render: (_, record) => {
        const { deadlineProcessFlag, leftProcessTime } = record;
        let color = 'gray';
        if (deadlineProcessFlag === 1 && leftProcessTime) {
          color = 'red';
        }
        if (deadlineProcessFlag === 2) {
          color = 'orange';
        }

        const leftProcessTimeFormat = leftProcessTime ?? '-';
        return (
          <TypographyV2.Text style={{ color }}>
            {deadlineProcessFlag === 2 ? (
              <Tag color="orange">即将超时</Tag>
            ) : null}
            {deadlineProcessFlag === 1 ? <Tag color="red">已超时</Tag> : null}
            {deadlineProcessFlag !== 1 || !deadlineProcessFlag
              ? leftProcessTimeFormat
              : null}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: 'time',
      title: '截止处理时间',
      dataIndex: 'deadlineProcessTime',
      key: 'deadlineProcessTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '售后状态',
      dataIndex: 'afterSaleStatusCaption',
      key: 'afterSaleStatusCaption',
      sort: true,
      render: (value, record) => {
        return (
          <TypographyV2.Text
            type={
              AfterSaleStatusTypeColor[
                record?.afterSaleStatus as unknown as AfterSaleStatusType
              ] || 'secondary'
            }
          >
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '系统售后类型',
      dataIndex: 'afterSaleTypeCaption',
      key: 'afterSaleTypeCaption',
      sort: true,
      render: (value, record) => {
        const { afterSaleType, afterSaleStatus, afterSaleTypeCaption } = record;
        //特殊情况发货前售后可以编辑
        const exchangeAfterSaleTypeAble = canExchangeAfterSaleType({
          markList: record?.orderMarkList?.map((e) => e?.markName),
          afterSaleStatus: afterSaleStatus as AfterSaleBillStatusEnum,
          afterSaleType: afterSaleType,
        });
        return (
          <TextItemEdit
            isEditAble={
              exchangeAfterSaleTypeAble && editAuthAble ? true : false
            }
            authId={AfterSaleOrderPermission.编辑}
            request={omsAfterSalesUpdateType}
            value={{
              label: afterSaleTypeCaption,
              value: `${afterSaleType}`,
            }}
            labelInValue
            extraParams={{
              afterSaleOrderIdList: [record?.id],
            }}
            textRender={
              <Tag
                color={AfterSalesBusinessTypeColor[afterSaleType]}
                className="rounded-sm"
              >
                {value}
              </Tag>
            }
            textClassName="text-description"
            onOk={() => {
              onReload();
            }}
            configForm={{
              type: 'select',
              fieldProps: {
                options: enumToOptions(AfterSalesBusinessTypeView),
                fieldNames: {
                  label: 'label',
                  value: 'value',
                },
                searchKey: 'label',
              },
              formItemProps: {
                name: 'afterSaleType',
                rules: [{ required: true, message: '请选择售后类型' }],
              },
            }}
          />
        );
        // return value ? (
        //   <Tag
        //     color={
        //       AfterSalesBusinessTypeColor[
        //         afterSaleType as keyof typeof AfterSalesBusinessTypeColor
        //       ]
        //     }
        //     className="rounded-sm"
        //   >
        //     {value}
        //   </Tag>
        // ) : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '线上售后状态',
      dataIndex: 'mallAfterSaleStatusCaption',
      key: 'mallAfterSaleStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '退货状态',
      sort: true,
      dataIndex: 'returnStatusCaption',
      key: 'returnStatusCaption',
      render: (value) => {
        return (
          <TypographyV2.Text
            className={value === '全部收货' ? 'text-success' : ''}
          >
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '退货物流公司',
      dataIndex: 'returnLogisticsName',
      key: 'returnLogisticsName',
      render: (_, record) => {
        const { returnStatus, returnLogisticsName } = record;
        if (
          returnStatus !== ReturnedStatus.SellerPartReceived &&
          returnStatus !== ReturnedStatus.SellerHasReceiveGoods &&
          returnStatus !== ReturnedStatus.SellerAllReceived &&
          editAuthAble
        ) {
          return (
            <TextItemEdit
              value={{
                label: returnLogisticsName!,
                value: returnLogisticsName!,
              }}
              request={omsAfterSalesUpdateLogistics}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
                returnLogisticsNo: record?.returnLogisticsNo,
              }}
              onOk={() => onReload?.()}
              labelInValue
              isAutoBlur
              textClassName="text-description"
              configForm={{
                type: 'returnLogisticsCompanySelect',
                fieldProps: {
                  labelInValue: true,
                  fieldNames: {
                    label: 'logisticsName',
                    value: 'logisticsName',
                  },
                },
                formItemProps: {
                  name: 'returnLogisticsName',
                },
              }}
            />
          );
        } else {
          return (
            <TypographyV2.Text>{returnLogisticsName || '-'}</TypographyV2.Text>
          );
        }
      },
    },
    {
      width: ColumnWidth.Action,
      title: '退货物流单号',
      dataIndex: 'returnLogisticsNo',
      key: 'returnLogisticsNo',
      sort: true,
      render: (_, record) => {
        const { returnStatus, returnLogisticsNo } = record;
        if (
          returnStatus !== ReturnedStatus.SellerPartReceived &&
          returnStatus !== ReturnedStatus.SellerHasReceiveGoods &&
          returnStatus !== ReturnedStatus.SellerAllReceived &&
          editAuthAble
        ) {
          return (
            <TextItemEdit
              value={returnLogisticsNo || ''}
              request={omsAfterSalesUpdateLogistics}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
                returnLogisticsName: record?.returnLogisticsName,
              }}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'input',
                formItemProps: {
                  name: 'returnLogisticsNo',
                },
              }}
              textRender={
                <LogisticsDetailDrawer
                  logisticsNo={returnLogisticsNo}
                  saleOrderId={record.saleOrderId}
                />
              }
            />
          );
        } else {
          return (
            <LogisticsDetailDrawer
              logisticsNo={returnLogisticsNo}
              saleOrderId={record.saleOrderId}
            />
          );
        }
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '售后附件/备注',
      dataIndex: 'remark',
      key: 'remark',
      render: (_, record) => {
        return (
          <AfterSaleRemarkAttachment
            value={{
              afterSaleAttachment: {
                remark: record?.remark,
                attachmentUrlList: record?.attachment
                  ? record?.attachment?.split(',')
                  : [],
              },
            }}
            afterSaleOrderId={record?.id}
            viewMode={AfterSaleViewModeEnum.我的视角}
            hasAuth={editAuthAble}
            reload={onReload}
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '供分销附件/备注',
      dataIndex: 'supplierDistributionRemark',
      key: 'supplierDistributionRemark',
      render: (_, record) => {
        const {
          supplierDistributionRemark,
          supplierDistributionAttachment,
          attachmentUpdateTime,
        } = record?.afterSaleOrderExtVO || {};
        return (
          <AfterSaleRemarkAttachment
            value={{
              afterSaleAttachment: {
                remark: supplierDistributionRemark,
                attachmentUrlList: supplierDistributionAttachment
                  ? supplierDistributionAttachment.split(',')
                  : [],
              },
              supplierDistributionAttachment: [
                {
                  attachmentUpdateTime: attachmentUpdateTime,
                  remark: supplierDistributionRemark,
                  attachmentUrlList: supplierDistributionAttachment
                    ? supplierDistributionAttachment.split(',')
                    : [],
                },
              ],
            }}
            reload={onReload}
            afterSaleOrderId={record?.id}
            afterOpen={() => {
              const isOnlineAfterSaleOrder = getIsOnlineOrder(
                record?.businessType,
                record?.qiMenSupplierFlag ?? false,
                record?.rootOrderId !== '-1',
              );
              return isOnlineAfterSaleOrder;
            }}
            viewMode={AfterSaleViewModeEnum.供分视角}
            hasAuth={editAuthAble}
          />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '换货/补发订单号',
      dataIndex: 'reissueSaleOrderId',
      key: 'reissueSaleOrderId',
      sort: true,
      render: (_, record) => {
        return record?.reissueSaleOrderId ? (
          <OrderDetails
            saleOrderId={record?.reissueSaleOrderId}
            text={record?.reissueSaleOrderId}
            copyable
          />
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Action,
      title: '换货/补发进度',
      dataIndex: 'reissueProcessCaption',
      key: 'reissueProcessCaption',
      sort: true,
      render: (value) => {
        return value ? <TypographyV2.Text>{value}</TypographyV2.Text> : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      sort: true,
      render: (value, record) => {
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
      width: ColumnWidth.Action,
      title: '线上售后单号',
      dataIndex: 'afterExtOriginalId',
      key: 'afterExtOriginalId',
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
      title: '店铺名称',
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
      width: ColumnWidth.Remark,
      title: '应退金额',
      dataIndex: 'refundAmount',
      key: 'refundAmount',
      tooltips: '应退金额=商品的售后金额之和+退运费金额+卖家应补-买家应补',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '实退金额',
      dataIndex: 'refundRealAmount',
      key: 'refundRealAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '退运费金额',
      dataIndex: 'refundPostAmount',
      key: 'refundPostAmount',
      sort: true,
      render: (value, record) => {
        const { afterSaleType } = record;
        if (afterSaleType !== AfterSalesBusinessType.补发) {
          return (
            <TextItemEdit
              value={record?.refundPostAmount}
              isEditAble={editAuthAble}
              authId={AfterSaleOrderPermission.编辑}
              request={omsAfterSalesUpdateDetailPostAmount}
              labelInValue={false}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
              }}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'inputNumber',
                formItemProps: {
                  name: 'refundPostAmount',
                  rules: [{ required: true, message: '退运费金额' }],
                },
                fieldProps: {
                  ...inputNumberProps.price,
                  min: 0,
                  max: maxInputDecimal,
                  placeholder: '退运费金额',
                },
              }}
            />
          );
        }
        return <TypographyV2.Text>{value}</TypographyV2.Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '买家应补',
      dataIndex: 'buyerCompensateAmount',
      key: 'buyerCompensateAmount',
      sort: true,
      render: (value, record) => {
        const { afterSaleType, afterSaleStatus } = record;
        if (
          afterSaleType === AfterSalesBusinessType.退货 ||
          afterSaleType === AfterSalesBusinessType.拒收退货
        ) {
          return (
            <TextItemEdit
              value={record?.buyerCompensateAmount}
              isEditAble={
                afterSaleStatus === AfterSaleBillStatusEnum.WaitAudit &&
                editAuthAble
                  ? true
                  : false
              }
              authId={AfterSaleOrderPermission.编辑}
              request={omsAfterSalesUpdateDetailBuyerRefundAmount}
              nilValue={-1}
              labelInValue={false}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
              }}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'inputNumber',
                formItemProps: {
                  name: 'buyerCompensateAmount',
                  rules: [{ required: false, message: '买家应补' }],
                },
                fieldProps: {
                  ...inputNumberProps.price,
                  min: 0,
                  max: maxInputDecimal,
                  placeholder: '买家应补',
                },
              }}
            />
          );
        }
        return <TypographyV2.Text>{value ?? '-'}</TypographyV2.Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '卖家应补',
      dataIndex: 'sellerCompensateAmount',
      key: 'sellerCompensateAmount',
      sort: true,
      render: (value, record) => {
        const { afterSaleType, afterSaleStatus } = record;
        if (afterSaleType === AfterSalesBusinessType.退款) {
          return (
            <TextItemEdit
              value={record?.sellerCompensateAmount}
              isEditAble={
                afterSaleStatus === AfterSaleBillStatusEnum.WaitAudit &&
                editAuthAble
                  ? true
                  : false
              }
              authId={AfterSaleOrderPermission.编辑}
              nilValue={-1}
              request={omsAfterSalesUpdateDetailBuyerRefundAmount}
              labelInValue={false}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
              }}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'inputNumber',
                formItemProps: {
                  name: 'sellerCompensateAmount',
                  rules: [{ required: false, message: '卖家应补' }],
                },
                fieldProps: {
                  ...inputNumberProps.price,
                  min: 0,
                  max: maxInputDecimal,
                  placeholder: '卖家应补',
                },
              }}
            />
          );
        }
        return <TypographyV2.Text>{value ?? '-'}</TypographyV2.Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '退款状态',
      sort: true,
      tooltips:
        '退款给买家，当退款状态为已退款时，表示资金已经全部退回（仅表示本地退款状态，与平台退款状态无关）',
      dataIndex: 'refundStatusCaption',
      key: 'refundStatusCaption',
      render: (value, record) => {
        const { refundStatus, refundStatusCaption } = record;
        return (
          <TypographyV2.Text
            className={
              SupplierAfterSaleReturnStatusColor[
                refundStatus || SupplierRefundStatusEnum.无需退款
              ]
            }
          >
            {refundStatusCaption}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '售后原因',
      dataIndex: 'refundReason',
      key: 'refundReason',
      sort: true,
      render: (value, record) => {
        const { afterSaleStatus, refundReason } = record;
        const find = dataEnum?.refundReasonEnum?.find(
          (item) => item.key === refundReason,
        );
        const flag =
          afterSaleStatus === AfterSaleBillStatusEnum.WaitAudit && editAuthAble;
        if (flag) {
          return (
            <TextItemEdit
              value={(find?.key || value) as string}
              isEditAble={flag}
              request={omsAfterSalesUpdateReason}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
              }}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'select',
                fieldProps: {
                  options: dataEnum?.refundReasonEnum || [],
                  fieldNames: {
                    label: 'key',
                    value: 'key',
                  },
                },
                formItemProps: {
                  name: 'refundReason',
                  rules: [{ required: true, message: '请选择售后原因' }],
                },
              }}
            />
          );
        } else {
          return <>{refundReason || '-'}</>;
        }
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '售后单来源',
      dataIndex: 'srcChannelCaption',
      key: 'srcChannelCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家售后留言',
      dataIndex: 'buyerRefundWords',
      key: 'buyerRefundWords',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '分销商',
      dataIndex: 'distributorName',
      key: 'distributorName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '售后异常',
      dataIndex: 'refundExceptionCaption',
      key: 'refundExceptionCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '提交供应商',
      dataIndex: 'submitSupplierCaption',
      key: 'submitSupplierCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商售后状态',
      dataIndex: 'supplierAfterSaleStatusCaption',
      key: 'supplierAfterSaleStatusCaption',
      sort: true,
      render: (value, record) => {
        const { supplierAfterSaleStatus } = record;
        return (
          <TypographyV2.Text
            className={
              SupplierAfterSaleStatusColor[
                supplierAfterSaleStatus || SupplierAfterSaleStatusEnum.已取消
              ]
            }
          >
            {value || '-'}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '供应商退款状态',
      tooltips: '供应商退款给我，当退款状态为已退款时，表示资金已经全部退回',
      dataIndex: 'supplierRefundStatusCaption',
      key: 'supplierRefundStatusCaption',
      sort: true,
      render: (value, record) => {
        const { supplierRefundStatus, supplierRefundAmount } = record;
        return (
          <TypographyV2.Text
            className={
              SupplierAfterSaleReturnStatusColor[
                supplierRefundStatus || SupplierRefundStatusEnum.无需退款
              ]
            }
          >
            {value || '-'}
            {supplierRefundAmount &&
            SupplierRefundStatusEnum.无需退款 !== supplierRefundStatus ? (
              <TypographyV2.Text className="ml-[4px] text-text-quaternary">
                应退 {supplierRefundAmount}
              </TypographyV2.Text>
            ) : null}
          </TypographyV2.Text>
        );
      },
    },

    {
      width: ColumnWidth.Action,
      title: '退货仓库',
      dataIndex: 'refundWarehouseName',
      key: 'refundWarehouseName',
      sort: true,
      render: (value, record) => {
        const { returnStatus, refundWarehouseId } = record;
        if (
          returnStatus !== ReturnedStatus.SellerHasReceiveGoods &&
          record?.pushErpStatus !== PushCloudWarehouseStatus.已推送 &&
          record?.pushErpStatus !== PushCloudWarehouseStatus.推送中 &&
          editAuthAble
        ) {
          return (
            <TextItemEdit
              value={{
                label: record.refundWarehouseName!,
                value: refundWarehouseId!,
              }}
              request={omsAfterSalesUpdateWarehouse}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
              }}
              onOk={() => onReload?.()}
              labelInValue
              isAutoBlur
              textClassName="text-description"
              customSave={async (v: CommonRecord) => {
                const response = await updateWarehouse({
                  afterSaleOrderIdList: [record?.id] as string[],
                  refundWarehouseId: v?.refundWarehouseId.value as string,
                });
                batchOperationConfirm({
                  response: response,
                  tableId: 'updateWarehouseId',
                  copyKey: 'key',
                  reload: onReload,
                  getTableColumns: () => [
                    {
                      title: '售后订单号',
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
                return true;
              }}
              configForm={{
                type: 'warehouseSelect',
                fieldProps: {
                  params: {
                    permission: false,
                    enable: true,
                  },
                  fieldNames: {
                    label: 'label',
                    value: 'value',
                  },
                },
                formItemProps: {
                  name: 'refundWarehouseId',
                  rules: [{ required: true, message: '请选择退货仓库' }],
                },
              }}
            />
          );
        } else {
          return <TypographyV2.Text>{value || '-'}</TypographyV2.Text>;
        }
      },
    },
    {
      width: ColumnWidth.Action,
      title: '云仓推送状态',
      dataIndex: 'pushErpStatusCaption',
      key: 'pushErpStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '原订单卖家备注',
      dataIndex: 'originalSaleRemark',
      key: 'originalSaleRemark',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '原订单状态',
      dataIndex: 'originalSaleStatusCaption',
      key: 'originalSaleStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '原订单标签',
      dataIndex: 'originalSaleTag',
      key: 'originalSaleTag',
      render: (value, record) => (
        <OrderTag orderTag={record?.originalSaleTagList || []} />
      ),
    },
    {
      width: ColumnWidth.Remark,
      title: '原订单发货仓',
      dataIndex: 'originalSaleWarehouseName',
      key: 'originalSaleWarehouseName',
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
      width: ColumnWidth.Remark,
      title: '发货物流单号',
      dataIndex: 'originalSaleLogisticsNo',
      key: 'originalSaleLogisticsNo',
      sort: true,
      render: (value: string, record) => {
        return (
          <LogisticsDetailDrawer
            logisticsNo={value}
            saleOrderId={record.saleOrderId}
          />
        );
      },
    },
    {
      width: 'time',
      title: '下单时间',
      dataIndex: 'originalSaleCreateTime',
      key: 'originalSaleCreateTime',
      sort: true,
    },
    {
      width: 'time',
      title: '付款时间',
      dataIndex: 'originalSalePayTime',
      key: 'originalSalePayTime',
      sort: true,
    },
    {
      width: 'time',
      title: '发货时间',
      dataIndex: 'originalSaleDeliveryTime',
      key: 'originalSaleDeliveryTime',
      sort: true,
    },
    {
      width: 'time',
      title: '申请时间',
      dataIndex: 'platformApplyTime',
      key: 'platformApplyTime',
      sort: true,
    },
    {
      width: 'time',
      title: '确认收货时间',
      dataIndex: 'confirmReceiptTime',
      key: 'confirmReceiptTime',
      sort: true,
    },
    {
      width: 'time',
      title: '审核时间',
      dataIndex: 'confirmTime',
      key: 'confirmTime',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '创建人',
      dataIndex: 'createUserName',
      key: 'createUserName',
    },
    {
      width: ColumnWidth.Remark,
      title: '审核人',
      dataIndex: 'confirmUserName',
      key: 'confirmUserName',
    },
    {
      width: ColumnWidth.Remark,
      title: '确认收货人',
      dataIndex: 'confirmReceiptUserName',
      key: 'confirmReceiptUserName',
    },
    {
      width: ColumnWidth.Remark,
      title: '生成退货单',
      dataIndex: 'genBillStatusCaption',
      key: 'genBillStatusCaption',
    },
    {
      width: ColumnWidth.BillNo,
      title: '销售退货单号',
      dataIndex: 'afterSaleOrderBillNo',
      key: 'afterSaleOrderBillNo',
      render: (v, _) => {
        return <TypographyV2.Text>{v ?? '-'}</TypographyV2.Text>;
      },
    },
    {
      width: ColumnWidth.BillNo,
      title: '费用单号',
      dataIndex: 'expenseBillNo',
      key: 'expenseBillNo',
      render: (_, record) => {
        return (
          <BillNoRenderer
            record={record}
            billNoKey="expenseBillNo"
            billIdKey="expenseBillId"
            billType={BillTypeEnum.费用单}
          />
        );
      },
    },
    {
      width: ColumnWidth.BillNo,
      title: '其他收入单号',
      dataIndex: 'otherIncomeBillNo',
      key: 'otherIncomeBillNo',
      render: (_, record) => {
        return (
          <BillNoRenderer
            record={record}
            billNoKey="otherIncomeBillNo"
            billIdKey="otherIncomeBillId"
            billType={BillTypeEnum.其他收入单}
          />
        );
      },
    },
    {
      width: ColumnWidth.BillNo,
      title: '收款单号',
      dataIndex: 'receiveBillNo',
      key: 'receiveBillNo',
      render: (_, record) => {
        return (
          <BillNoRenderer
            record={record}
            billNoKey="receiveBillNo"
            billIdKey="receiveBillId"
            billType={BillTypeEnum.收款单}
          />
        );
      },
    },
    {
      width: ColumnWidth.BillNo,
      title: '付款单号',
      dataIndex: 'payBillNo',
      key: 'payBillNo',
      render: (_, record) => {
        return (
          <BillNoRenderer
            record={record}
            billNoKey="payBillNo"
            billIdKey="payBillId"
            billType={BillTypeEnum.付款单}
          />
        );
      },
    },
    {
      width: 'billNo',
      title: '推送单号',
      dataIndex: 'pushErpOrderNo',
      key: 'pushErpOrderNo',
      batchCopy: true,
      sort: true,
    },
  ];
};

export const getSearchColumns = (props: {
  dataEnum?: OmsAfterSaleMapListSelectInputVO;
  /**售后状态 */
  afterSaleStatusList?: number[];
  /**线上售后状态 */
  mallAfterSaleStatusList?: number[];
  /**退货状态 */
  returnStatusList?: number[];
}) => {
  const {
    dataEnum,
    afterSaleStatusList,
    mallAfterSaleStatusList,
    returnStatusList,
  } = props;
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
        labelSelectName: 'timeType',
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
      type: 'collection',
      formItemProps: {
        label: '',
      },
      fieldProps: {
        nameOptions: logisticsNumberOptions?.map((item) => {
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
      formItemProps: {
        label: '',
      },
      fieldProps: {
        nameOptions: afterSaleBillNoOptions?.map((item) => {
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
      formItemProps: {
        label: '',
      },
      fieldProps: {
        nameOptions: receiverInfoOptions?.map((item) => {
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
      type: 'localSearchSelect',
      key: 'afterSaleTypeList',
      formItemProps: {
        label: '系统售后类型',
        name: 'afterSaleTypeList',
      },
      fieldProps: {
        options: dataEnum?.afterSaleTypeEnum,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'mallAfterSaleTypeList',
      formItemProps: {
        label: '线上售后类型',
        name: 'mallAfterSaleTypeList',
      },
      fieldProps: {
        options: dataEnum?.mallAfterSaleTypeEnum,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'afterSaleStatusList',
      formItemProps: {
        label: '',
        name: 'afterSaleStatusList',
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="售后状态">
            <Form.Item
              label=""
              name="afterSaleStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {dataEnum?.afterSaleStatusEnum?.map(
                  (item: Record<string, any>) => {
                    const isSelected = afterSaleStatusList?.includes(
                      item.value,
                    );
                    return (
                      <>
                        <Checkbox
                          key={item.key}
                          value={item.value}
                          className={`px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                        >
                          {item.key}
                        </Checkbox>
                      </>
                    );
                  },
                )}
              </Checkbox.Group>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      key: 'mallAfterSaleStatusList',
      formItemProps: {
        label: '',
        name: 'mallAfterSaleStatusList',
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="线上售后状态">
            <Form.Item
              label=""
              name="mallAfterSaleStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {dataEnum?.mallAfterSaleStatusEnum?.map(
                  (item: Record<string, any>) => {
                    const isSelected = mallAfterSaleStatusList?.includes(
                      item.value,
                    );
                    return (
                      <>
                        <Checkbox
                          key={item.key}
                          value={item.value}
                          className={`px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                        >
                          {item.key}
                        </Checkbox>
                      </>
                    );
                  },
                )}
              </Checkbox.Group>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      type: 'localSearchSelect',
      key: 'refundStatusList',
      formItemProps: {
        label: '退款状态',
        name: 'refundStatusList',
      },
      fieldProps: {
        options: dataEnum?.refundStatusEnum,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'supplierRefundStatusList',
      formItemProps: {
        label: '供应商退款状态',
        name: 'supplierRefundStatusList',
      },
      fieldProps: {
        options: dataEnum?.refundStatusEnum,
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
        nameOptions: billNoSearchOptions?.map((item) => {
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
      type: 'localSearchSelect',
      key: 'leftProcessQueryType',
      formItemProps: {
        label: '剩余处理时间',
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
      key: 'returnStatusList',
      formItemProps: {
        label: '',
        name: 'returnStatusList',
      },
      renderFormItem: () => {
        return (
          <CustomCollapse title="退货状态">
            <Form.Item
              label=""
              name="returnStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {returnGoodsStatusOptions.map((item) => {
                  const isSelected = returnStatusList?.includes(item.value);
                  return (
                    <>
                      {item.children && item.children.length > 0 ? (
                        <>
                          <CustomCollapse
                            title={
                              <Checkbox
                                key={item.value}
                                value={item.value}
                                className={`flex-1 px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                              >
                                {item.key}
                              </Checkbox>
                            }
                            className="!mb-0"
                            contentClassName="!pt-0"
                          >
                            {item.children
                              ? item.children.map((el) => {
                                  return (
                                    <Checkbox
                                      key={el.value}
                                      value={el.value}
                                      className={`flex-1 px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                                    >
                                      {el.key}
                                    </Checkbox>
                                  );
                                })
                              : null}
                          </CustomCollapse>
                        </>
                      ) : (
                        <Checkbox
                          key={item.value}
                          value={item.value}
                          className={`px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                        >
                          {item.key}
                        </Checkbox>
                      )}
                    </>
                  );
                })}
              </Checkbox.Group>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      type: 'localSearchSelect',
      key: 'businessTypeList',
      formItemProps: {
        label: '售后业务类型',
        name: 'businessTypeList',
      },
      fieldProps: {
        options: enumToOptions(OrderBillBusinessTypeView),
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
      key: 'refundExceptionIdList',
      formItemProps: {
        label: '售后异常',
        name: 'refundExceptionIdList',
      },
      fieldProps: {
        options: dataEnum?.refundExceptionEnum,
        mode: 'multiple',
        maxTagCount: 1,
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
      type: 'batchInput',
      formItemProps: {
        label: '规格编码',
        name: 'skuCodeList',
      },
      fieldProps: {
        placeholder: '请输入',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      key: 'originalWarehouseIdList',
      type: 'warehouseTableSelect',
      formItemProps: {
        label: '原单发货仓库',
        name: 'originalWarehouseIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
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
      key: 'refundWarehouseIdList',
      type: 'warehouseTableSelect',
      formItemProps: {
        label: '退货仓',
        name: 'refundWarehouseIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'submitSupplierList',
      formItemProps: {
        label: '提交供应商',
        name: 'submitSupplierList',
      },
      fieldProps: {
        options: submitSupplierOptions,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'pushErpStatusList',
      formItemProps: {
        label: '云仓推送状态',
        name: 'pushErpStatusList',
      },
      fieldProps: {
        options: dataEnum?.erpPushStatusEnum,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'genBillStatusList',
      formItemProps: {
        label: '生成退货单',
        name: 'genBillStatusList',
      },
      fieldProps: {
        options: createReturnBillsStatus,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'srcChannelList',
      formItemProps: {
        label: '售后单来源',
        name: 'srcChannelList',
      },
      fieldProps: {
        options: dataEnum?.srcChannelEnum,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'createUserIdList',
      type: 'staffTableSelect',
      formItemProps: {
        label: '创建人',
        name: 'createUserIdList',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'confirmReceiptUserId',
      type: 'staffTableSelect',
      formItemProps: {
        label: '确认收货人',
        name: 'confirmReceiptUserId',
      },
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        maxTagCount: 1,
      },
    },
    {
      key: 'afterSaleRemark',
      type: 'input',
      formItemProps: {
        label: '售后备注',
        name: 'remark',
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'refundRealAmount',
    needDecimals: 2,
  },
  {
    key: 'refundPostAmount',
    needDecimals: 2,
  },
  {
    key: 'buyerCompensateAmount',
    needDecimals: 2,
  },
  {
    key: 'sellerCompensateAmount',
    needDecimals: 2,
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
    label: '退货物流单号',
    fieldName: 'returnLogisticsNoList',
  },
  {
    label: '发货物流单号',
    fieldName: 'deliveryLogisticsNoList',
  },
  {
    label: '售后单号',
    fieldName: 'afterSaleOrderIdList',
  },
  {
    label: '线上售后单号',
    fieldName: 'afterExtOriginalIdList',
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
    label: '销售退货单号',
    fieldName: 'afterSaleOrderBillNoList',
  },
  {
    label: '费用单号',
    fieldName: 'expenseBillNoList',
  },
  {
    label: '其他收入单号',
    fieldName: 'otherIncomeBillNoList',
  },
  {
    label: '收款单号',
    fieldName: 'receiveBillNoList',
  },
  {
    label: '付款单号',
    fieldName: 'payBillNoList',
  },
  {
    label: '规格编码',
    fieldName: 'skuCodeList',
  },
];
