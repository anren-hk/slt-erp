import {
  ColumnWidth,
  Typography,
  type EditableTableColumnType,
  type FileUploadItemProps,
  type TableColumnType,
  type UploadFile,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type {
  PrintingBillDeliveryRecordVO,
  PrintingBillVO,
} from '@slt/services';
import {
  ApplyBillStatusType,
  DeliveryStatusType,
  NotifyBillStatusType,
  QuoteStatusType,
  ReceiptStatusType,
} from '../types';
import {
  MAX_INPUT_COUNT,
  MIN_POSITIVE_INT,
  PLACEHOLDER,
  zeroNumber,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import { AttachmentViewModal } from '../components/modal/AttachmentViewModal';
import { UploadStatus } from '@slt/upload-core';
import type { CommonRecord } from '@slt/base-utils';
import { getFileTypeByNumber } from './fileTypeAbout';
import dayjs from 'dayjs';

const { Text, Link } = Typography;

/** 实际采购成本问号文案 */
export const ACTUAL_PURCHASE_COST_TEXT =
  '当前金额将用于计算印刷申请单收货后系统自动生成采购入库单中商品的采购单价（采购单价 = 实际采购成本/印刷数量）';
/** 实际销售金额问号文案 */
export const ACTUAL_SALE_AMOUNT_TEXT =
  '当前金额将用于计算印刷通知单发货后系统自动生成销售出库单中商品的销售单价（销售单价 = 实际销售金额/印刷数量）';
/** 本次收货总数问号文案 */
export const RECEIPT_QUANTITY_TEXT =
  '该数量为上方发货记录中填写的【本次收货数量】的合计';

export const notifyBillStatusClassMap = {
  [NotifyBillStatusType['已关闭']]: 'text-text-quaternary',
  [NotifyBillStatusType['已拒绝']]: 'text-error',
  [NotifyBillStatusType['待接单']]: 'text-warning',
  [NotifyBillStatusType['已接单']]: 'text-success',
};

export const applyBillStatusClassMap = {
  [ApplyBillStatusType['草稿']]: 'text-text-quaternary',
  [ApplyBillStatusType['已关闭']]: 'text-text-quaternary',
  [ApplyBillStatusType['已拒绝']]: 'text-error',
  [ApplyBillStatusType['待接单']]: 'text-warning',
  [ApplyBillStatusType['已接单']]: 'text-success',
};

export const quoteStatusClassMap = {
  [QuoteStatusType['未报价']]: 'text-text-quaternary',
  [QuoteStatusType['待确认报价']]: 'text-warning',
  [QuoteStatusType['已确认报价']]: 'text-success',
};

export const deliveryStatusClassMap = {
  [DeliveryStatusType['未发货']]: 'text-text-quaternary',
  [DeliveryStatusType['部分发货']]: 'text-warning',
  [DeliveryStatusType['全部发货']]: 'text-success',
};

export const receiptStatusClassMap = {
  [ReceiptStatusType['未收货']]: 'text-text-quaternary',
  [ReceiptStatusType['部分收货']]: 'text-warning',
  [ReceiptStatusType['全部收货']]: 'text-success',
};

export const sourceNumberSearchColumns: QueryFormListItem = {
  type: 'input',
  key: 'referBillNo',
  formItemProps: {
    label: '来源单号',
    name: 'referBillNo',
  },
};

/** 印刷申请单列表列 */
export const applySheetTableColumns: TableColumnType<PrintingBillVO>[] = [
  {
    width: ColumnWidth.Time,
    title: '单据日期',
    dataIndex: 'billDateTime',
    key: 'billDateTime',
  },
  {
    width: ColumnWidth.Common,
    title: '单据类型',
    dataIndex: 'billType',
    key: 'billType',
    render: () => {
      return <Text>印刷申请单</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '印刷厂',
    dataIndex: 'customerName',
    key: 'customerName',
  },
  {
    width: ColumnWidth.Common,
    title: '委托出版社',
    dataIndex: 'entrustPublishHouseName',
    key: 'entrustPublishHouseName',
  },
  {
    width: ColumnWidth.Common,
    title: '单据状态',
    dataIndex: 'billStatus',
    key: 'billStatus',
    render: (status: ApplyBillStatusType) => {
      const text = ApplyBillStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={applyBillStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '报价状态',
    dataIndex: 'offerStatus',
    key: 'offerStatus',
    render: (status: QuoteStatusType) => {
      const text = QuoteStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={quoteStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '发货状态',
    dataIndex: 'deliveryStatus',
    key: 'deliveryStatus',
    render: (status: DeliveryStatusType) => {
      const text = DeliveryStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={deliveryStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '收货状态',
    dataIndex: 'receivedStatus',
    key: 'receivedStatus',
    render: (status: ReceiptStatusType) => {
      const text = ReceiptStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={receiptStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    title: '是否提供样书',
    dataIndex: 'offerSample',
    key: 'offerSample',
    render: (offerSample: boolean) => {
      if (offerSample === false) {
        return <Text>否</Text>;
      } else if (offerSample === true) {
        return <Text>是</Text>;
      } else {
        return <Text>{PLACEHOLDER}</Text>;
      }
    },
  },
  {
    width: ColumnWidth.Time,
    title: '期望交货日期',
    dataIndex: 'expectDeliveryTime',
    key: 'expectDeliveryTime',
    render: (value) => {
      if (!value) {
        return <Text>{PLACEHOLDER}</Text>;
      }
      return <Text>{dayjs(value).format('YYYY-MM-DD')}</Text>;
    },
  },
  {
    width: ColumnWidth.Time,
    title: '预计交货日期',
    dataIndex: 'predictDeliveryTime',
    key: 'predictDeliveryTime',
    render: (_, record) => {
      if (!record) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      const { printingBillOffer } = record;
      if (!printingBillOffer?.predictDeliveryTime) {
        return <Text>{PLACEHOLDER}</Text>;
      }
      return (
        <Text>
          {dayjs(printingBillOffer.predictDeliveryTime).format('YYYY-MM-DD')}
        </Text>
      );
    },
  },
  {
    width: ColumnWidth.Number,
    title: '印刷数量',
    dataIndex: 'qty',
    key: 'qty',
  },
  {
    width: ColumnWidth.Number,
    title: '已发货数量',
    dataIndex: 'deliveryQty',
    key: 'deliveryQty',
  },
  {
    width: ColumnWidth.Number,
    title: '未发货数量',
    dataIndex: 'waitDeliveryQty',
    key: 'waitDeliveryQty',
  },
  {
    width: ColumnWidth.Number,
    title: '已收货数量',
    dataIndex: 'receivedQty',
    key: 'receivedQty',
  },
  {
    width: ColumnWidth.Number,
    title: '未收货数量',
    dataIndex: 'waitReceiveQty',
    key: 'waitReceiveQty',
  },
  {
    width: ColumnWidth.Number,
    title: '报价金额',
    dataIndex: 'offerAmount',
    key: 'offerAmount',
    render: (_, record) => {
      if (record?.printingBillOffer?.orderOfferPrice) {
        return <Text>{record.printingBillOffer.orderOfferPrice}</Text>;
      }
      return <Text>{PLACEHOLDER}</Text>;
    },
  },
  {
    width: ColumnWidth.Number,
    title: '实际采购成本',
    dataIndex: 'actualCostAmount',
    key: 'actualCostAmount',
    render: (_, record) => {
      if (record?.printingBillOffer?.actualSalePrice) {
        return <Text>{record.printingBillOffer.actualSalePrice}</Text>;
      }
      return <Text>{PLACEHOLDER}</Text>;
    },
  },
  {
    width: ColumnWidth.Remark,
    title: '单据备注',
    dataIndex: 'billRemark',
    key: 'billRemark',
  },
  {
    width: ColumnWidth.Remark,
    title: '接单备注',
    dataIndex: 'orderAcceptRemark',
    key: 'orderAcceptRemark',
  },
  {
    width: ColumnWidth.Remark,
    title: '关闭原因',
    dataIndex: 'closeReason',
    key: 'closeReason',
  },
  {
    width: ColumnWidth.Common,
    title: '业务员',
    dataIndex: 'salesManName',
    key: 'salesManName',
  },
  {
    width: ColumnWidth.Time,
    title: '创建时间',
    dataIndex: 'gmtCreate',
    key: 'gmtCreate',
  },
  {
    width: ColumnWidth.Time,
    title: '最后更新时间',
    dataIndex: 'gmtModified',
    key: 'gmtModified',
  },
];
/** 印刷通知单列表列 */
export const notifySheetTableColumns: TableColumnType<PrintingBillVO>[] = [
  {
    width: ColumnWidth.Time,
    title: '单据日期',
    dataIndex: 'billDateTime',
    key: 'billDateTime',
  },
  {
    width: ColumnWidth.Common,
    title: '单据类型',
    dataIndex: 'billType',
    key: 'billType',
    render: () => {
      return <Text>印刷通知单</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '出版商',
    dataIndex: 'customerName',
    key: 'customerName',
  },
  {
    width: ColumnWidth.Common,
    title: '委托出版社',
    dataIndex: 'entrustPublishHouseName',
    key: 'entrustPublishHouseName',
  },
  {
    width: ColumnWidth.Common,
    title: '来源单号',
    dataIndex: 'referBillNo',
    key: 'referBillNo',
  },
  {
    width: ColumnWidth.Common,
    title: '单据状态',
    dataIndex: 'billStatus',
    key: 'billStatus',
    render: (status: NotifyBillStatusType) => {
      const text = NotifyBillStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={notifyBillStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '报价状态',
    dataIndex: 'offerStatus',
    key: 'offerStatus',
    render: (status: QuoteStatusType) => {
      const text = QuoteStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={quoteStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '发货状态',
    dataIndex: 'deliveryStatus',
    key: 'deliveryStatus',
    render: (status: DeliveryStatusType) => {
      const text = DeliveryStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={deliveryStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Common,
    title: '收货状态',
    dataIndex: 'receivedStatus',
    key: 'receivedStatus',
    render: (status: ReceiptStatusType) => {
      const text = ReceiptStatusType[status];
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      return <Text className={receiptStatusClassMap[status]}>{text}</Text>;
    },
  },
  {
    title: '是否提供样书',
    dataIndex: 'offerSample',
    key: 'offerSample',
    render: (offerSample: boolean) => {
      if (offerSample === false) {
        return <Text>否</Text>;
      } else if (offerSample === true) {
        return <Text>是</Text>;
      } else {
        return <Text>{PLACEHOLDER}</Text>;
      }
    },
  },
  {
    width: ColumnWidth.Time,
    title: '期望交货日期',
    dataIndex: 'expectDeliveryTime',
    key: 'expectDeliveryTime',
    render: (value) => {
      if (!value) {
        return <Text>{PLACEHOLDER}</Text>;
      }
      return <Text>{dayjs(value).format('YYYY-MM-DD')}</Text>;
    },
  },
  {
    width: ColumnWidth.Time,
    title: '预计交货日期',
    dataIndex: 'predictDeliveryTime',
    key: 'predictDeliveryTime',
    render: (_, record) => {
      if (!record) {
        return <Text>{PLACEHOLDER}</Text>;
      }

      const { printingBillOffer } = record;
      if (!printingBillOffer?.predictDeliveryTime) {
        return <Text>{PLACEHOLDER}</Text>;
      }
      return (
        <Text>
          {dayjs(printingBillOffer.predictDeliveryTime).format('YYYY-MM-DD')}
        </Text>
      );
    },
  },
  {
    width: ColumnWidth.Number,
    title: '印刷数量',
    dataIndex: 'qty',
    key: 'qty',
  },
  {
    width: ColumnWidth.Number,
    title: '已发货数量',
    dataIndex: 'deliveryQty',
    key: 'deliveryQty',
  },
  {
    width: ColumnWidth.Number,
    title: '已收货数量',
    dataIndex: 'receivedQty',
    key: 'receivedQty',
  },
  {
    width: ColumnWidth.Number,
    title: '未发货数量',
    dataIndex: 'waitDeliveryQty',
    key: 'waitDeliveryQty',
  },
  {
    width: ColumnWidth.Number,
    title: '未收货数量',
    dataIndex: 'waitReceiveQty',
    key: 'waitReceiveQty',
  },
  {
    width: ColumnWidth.Number,
    title: '报价金额',
    dataIndex: 'offerAmount',
    key: 'offerAmount',
    render: (_, record) => {
      if (record?.printingBillOffer?.orderOfferPrice) {
        return <Text>{record.printingBillOffer.orderOfferPrice}</Text>;
      }
      return <Text>{PLACEHOLDER}</Text>;
    },
  },
  {
    width: ColumnWidth.Number,
    title: '实际销售金额',
    dataIndex: 'actualSalesAmount',
    key: 'actualSalesAmount',
    render: (_, record) => {
      if (record?.printingBillOffer?.actualSalePrice) {
        return <Text>{record.printingBillOffer.actualSalePrice}</Text>;
      }
      return <Text>{PLACEHOLDER}</Text>;
    },
  },
  {
    width: ColumnWidth.Remark,
    title: '单据备注',
    dataIndex: 'billRemark',
    key: 'billRemark',
  },
  {
    width: ColumnWidth.Remark,
    title: '接单备注',
    dataIndex: 'orderAcceptRemark',
    key: 'orderAcceptRemark',
  },
  {
    width: ColumnWidth.Remark,
    title: '关闭原因',
    dataIndex: 'closeReason',
    key: 'closeReason',
  },
  {
    width: ColumnWidth.Time,
    title: '创建时间',
    dataIndex: 'gmtCreate',
    key: 'gmtCreate',
  },
  {
    width: ColumnWidth.Time,
    title: '最后更新时间',
    dataIndex: 'gmtModified',
    key: 'gmtModified',
  },
];
/** 确认收货弹窗--发货记录列表列 */
export const deliveryRecordColumns: EditableTableColumnType<PrintingBillDeliveryRecordVO>[] =
  [
    {
      title: '收货方式',
      dataIndex: 'receiveMethod',
      key: 'receiveMethod',
      render: (record) => {
        if (!record) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        if (record.receiveMethod === 1) {
          return <Text>自有仓收货</Text>;
        } else if (record.receiveMethod === 2) {
          return <Text>客户仓收货</Text>;
        } else {
          return <Text>{PLACEHOLDER}</Text>;
        }
      },
      editable: false,
    },
    {
      title: '收货仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
      editable: false,
    },
    {
      title: '关联客户',
      dataIndex: 'referCustomerName',
      key: 'referCustomerName',
      editable: false,
    },
    {
      width: ColumnWidth.Time,
      title: '发货日期',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      editable: false,
      render: (record) => {
        if (!record) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const { deliveryTime } = record;
        if (!deliveryTime) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(deliveryTime).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '发货地址',
      dataIndex: 'detailAddress',
      key: 'detailAddress',
      editable: false,
      render: (record) => {
        if (!record) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const { cascadeNodeList = [], detailAddress } = record;
        if (!cascadeNodeList || cascadeNodeList.length === 0) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const addressInfo = cascadeNodeList
          ?.map((item) => item.label)
          .join(' ');
        const address = `${addressInfo} ${detailAddress}`;
        return <Text>{address}</Text>;
      },
    },
    {
      width: ColumnWidth.Number,
      title: '本次发货数量',
      dataIndex: 'qty',
      key: 'qty',
      editable: false,
    },
    {
      width: ColumnWidth.Number,
      title: '已收货数量',
      dataIndex: 'receivedQty',
      key: 'receivedQty',
      editable: false,
    },
    {
      width: ColumnWidth.Number,
      title: '未收货数量',
      dataIndex: 'waitReceiveQty',
      key: 'waitReceiveQty',
      editable: false,
    },
    // NOTE:这个字段是自定义的，调接口时需要将该值赋值给qty
    {
      width: ColumnWidth.Phone,
      title: '本次收货数量',
      dataIndex: 'currentReceivedQty',
      valueType: 'inputNumber',
      key: 'currentReceivedQty',
      formItemProps: {
        rulesWithRecord: (record) => {
          return [
            {
              validator: async (_, value: number) => {
                const { waitReceiveQty } = record || {};
                if (!isNil(waitReceiveQty) && value > waitReceiveQty) {
                  return Promise.reject('数量不能＞未收货数量');
                }
                return Promise.resolve();
              },
            },
          ];
        },
      },
      fieldProps: {
        min: zeroNumber,
        max: MAX_INPUT_COUNT,
        step: MIN_POSITIVE_INT,
        precision: zeroNumber,
      },
    },
    {
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      editable: false,
    },
    {
      width: ColumnWidth.Time,
      title: '预计到货日期',
      dataIndex: 'predictDeliveryTime',
      key: 'predictDeliveryTime',
      editable: false,
      render: (record) => {
        if (!record) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const { predictDeliveryTime } = record;
        if (!predictDeliveryTime) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(predictDeliveryTime).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '发货备注',
      dataIndex: 'remark',
      key: 'remark',
      editable: false,
    },
    {
      title: '发货附件',
      dataIndex: 'deliveryAttachment',
      key: 'deliveryAttachment',
      render: (record) => {
        if (!record) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const { attachmentList = [] } = record;
        if (!attachmentList || attachmentList.length === 0) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const uploadFileItemList = attachmentList.map((item, index) => ({
          name: item.fileName,
          url: item.fileUrl,
          type: getFileTypeByNumber(item.fileType) || '',
          size: 10,
          uid: index + '',
          status: UploadStatus.Done,
        }));
        return <AttachmentViewModal uploadFileItemList={uploadFileItemList} />;
      },
    },
  ];
