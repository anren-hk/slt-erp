import {
  AttachmentUpload,
  ColumnWidth,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type {
  AttachmentBO,
  PrintingBillDeliveryRecordVO,
  PrintingBillGoodsDetailVO,
  PrintingBillOfferVO,
  PrintingBillReceiveRecordVO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { getFileTypeByNumber } from '../utils/fileTypeAbout';
import { UploadStatus } from '@slt/upload-core';
import { AttachmentViewModal } from '../components/modal/AttachmentViewModal';
import dayjs from 'dayjs';
import type { PrintingSheetType } from '../types';

const { Text, Link } = Typography;

export const goodDetailColumns: TableColumnType<PrintingBillGoodsDetailVO>[] = [
  {
    title: '商品编码',
    dataIndex: 'goodsSpuNo',
    key: 'goodsSpuNo',
  },
  {
    title: '商品名称',
    dataIndex: 'goodsName',
    key: 'goodsName',
  },
  {
    title: '规格编码',
    dataIndex: 'goodsSkuNo',
    key: 'goodsSkuNo',
  },
  {
    title: '规格名称',
    dataIndex: 'goodsSkuName',
    key: 'goodsSkuName',
  },
  {
    title: '书名',
    dataIndex: 'bookName',
    key: 'bookName',
  },
  {
    width: ColumnWidth.Action,
    title: 'ISBN',
    dataIndex: 'isbn',
    key: 'isbn',
  },
  {
    title: '定价',
    dataIndex: 'pricing',
    key: 'pricing',
  },
  {
    width: ColumnWidth.Time,
    title: '出版时间',
    dataIndex: 'publicationTime',
    key: 'publicationTime',
  },
  {
    title: '出版社',
    dataIndex: 'publisherName',
    key: 'publisherName',
  },
  {
    title: '作者',
    dataIndex: 'author',
    key: 'author',
  },
  {
    width: ColumnWidth.Remark,
    title: '明细备注',
    dataIndex: 'remark',
    key: 'remark',
  },
];

export const getOfferListColumns = (type: PrintingSheetType) => {
  return [
    {
      width: ColumnWidth.Time,
      title: '操作时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      width: ColumnWidth.Number,
      title: '报价金额',
      dataIndex: 'orderOfferPrice',
      key: 'orderOfferPrice',
    },
    ...(type === 2
      ? [
          {
            width: ColumnWidth.Number,
            title: '实际销售金额',
            dataIndex: 'actualSalePrice',
            key: 'actualSalePrice',
          },
        ]
      : []),
    {
      width: ColumnWidth.Time,
      title: '预计到货时间',
      dataIndex: 'predictDeliveryTime',
      key: 'predictDeliveryTime',
      render: (predictDeliveryTime: string) => {
        if (!predictDeliveryTime) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(predictDeliveryTime).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '报价备注',
      dataIndex: 'explain',
      key: 'explain',
    },
    {
      title: '报价附件',
      dataIndex: 'attachmentList',
      key: 'attachmentList',
      render: (attachmentList: AttachmentBO[]) => {
        if (!attachmentList || attachmentList.length === 0) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const uploadFileItemList = attachmentList?.map((item, index) => ({
          name: item.fileName || '',
          url: item.fileUrl,
          type: getFileTypeByNumber(item.fileType) || '',
          size: 10,
          uid: index + '',
          status: UploadStatus.Done,
        }));
        return <AttachmentViewModal uploadFileItemList={uploadFileItemList} />;
      },
    },
    {
      title: '确认报价结果',
      dataIndex: 'result',
      key: 'result',
      render: (result: number) => {
        if (result === 1) {
          return <Text>接收报价</Text>;
        } else if (result === 2) {
          return <Text>拒绝报价</Text>;
        } else {
          return <Text>{PLACEHOLDER}</Text>;
        }
      },
    },
    ...(type === 1
      ? [
          {
            width: ColumnWidth.Number,
            title: '实际采购成本',
            dataIndex: 'actualSalePrice',
            key: 'actualSalePrice',
          },
        ]
      : []),
    {
      width: ColumnWidth.Remark,
      title: '拒绝报价原因',
      dataIndex: 'rejectReason',
      key: 'rejectReason',
    },
  ] as TableColumnType<PrintingBillOfferVO>[];
};

export const SampleDeliveryRecordColumns: TableColumnType<PrintingBillDeliveryRecordVO>[] =
  [
    {
      width: ColumnWidth.Time,
      title: '发货日期',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      render: (predictDeliveryTime: string) => {
        if (!predictDeliveryTime) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(predictDeliveryTime).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '样书发货地址',
      dataIndex: 'detailAddress',
      key: 'detailAddress',
      render: (_: string, record: PrintingBillDeliveryRecordVO) => {
        const { cascadeNodeList, detailAddress } = record;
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
      title: '样书发货数量',
      dataIndex: 'qty',
      key: 'qty',
    },
    {
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
    },
    {
      width: ColumnWidth.Time,
      title: '预计到货日期',
      dataIndex: 'predictDeliveryTime',
      key: 'predictDeliveryTime',
      render: (predictDeliveryTime: string) => {
        if (!predictDeliveryTime) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(predictDeliveryTime).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '样书发货备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '样书发货附件',
      dataIndex: 'attachmentList',
      key: 'attachmentList',
      render: (attachmentList: AttachmentBO[]) => {
        if (!attachmentList || attachmentList.length === 0) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const uploadFileItemList = attachmentList?.map((item, index) => ({
          name: item.fileName || '',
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

export const getDeliveryRecordColumns = (options: {
  sheetType: PrintingSheetType;
  handleToOutWarehouse: (id?: string) => void;
}) => {
  const { sheetType, handleToOutWarehouse } = options;
  return [
    ...(sheetType === 1
      ? [
          {
            title: '收货仓类型',
            dataIndex: 'receiveMethod',
            key: 'receiveMethod',
            render: (value: number) => {
              if (value === 1) {
                return <Text>自有仓</Text>;
              } else if (value === 2) {
                return <Text>客户仓</Text>;
              } else {
                return <Text>{PLACEHOLDER}</Text>;
              }
            },
          },
          {
            title: '收货仓库',
            dataIndex: 'warehouseName',
            key: 'warehouseName',
          },
          {
            title: '关联客户',
            dataIndex: 'referCustomerName',
            key: 'referCustomerName',
          },
        ]
      : [
          {
            width: ColumnWidth.Time,
            title: '操作时间',
            dataIndex: 'gmtModified',
            key: 'gmtModified',
          },
        ]),
    {
      width: ColumnWidth.Time,
      title: '发货日期',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      render: (value) => {
        if (!value) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(value).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '发货地址',
      dataIndex: 'detailAddress',
      key: 'detailAddress',
      render: (_: string, record: PrintingBillDeliveryRecordVO) => {
        const { cascadeNodeList, detailAddress } = record;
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
    },
    ...(sheetType === 1
      ? [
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
        ]
      : []),
    {
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
    },
    {
      width: ColumnWidth.Time,
      title: '预计到货日期',
      dataIndex: 'predictDeliveryTime',
      key: 'predictDeliveryTime',
      render: (value) => {
        if (!value) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(value).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '发货备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '附件',
      dataIndex: 'attachmentList',
      key: 'attachmentList',
      render: (attachmentList: AttachmentBO[]) => {
        if (!attachmentList || attachmentList.length === 0) {
          return <Text>{PLACEHOLDER}</Text>;
        }

        const uploadFileItemList = attachmentList?.map((item, index) => ({
          name: item.fileName || '',
          url: item.fileUrl,
          type: getFileTypeByNumber(item.fileType) || '',
          size: 10,
          uid: index + '',
          status: UploadStatus.Done,
        }));
        return <AttachmentViewModal uploadFileItemList={uploadFileItemList} />;
      },
    },
    ...(sheetType === 2
      ? [
          {
            width: ColumnWidth.Action,
            title: '关联销售出库单',
            dataIndex: 'salesOutboundNo',
            key: 'salesOutboundNo',
            render: (value: string, record: PrintingBillDeliveryRecordVO) => {
              if (!value) {
                return <Text>{PLACEHOLDER}</Text>;
              }

              const { salesOutboundId } = record;
              return (
                <Link onClick={() => handleToOutWarehouse(salesOutboundId)}>
                  {value}
                </Link>
              );
            },
          },
        ]
      : []),
  ] as TableColumnType<PrintingBillDeliveryRecordVO>[];
};

export const getReceiveRecordColumns = (options: {
  handleToInWarehouse: (id?: string) => void;
  sheetType: PrintingSheetType;
}) => {
  const { handleToInWarehouse, sheetType } = options;
  return [
    {
      width: ColumnWidth.Time,
      title: '操作时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      width: ColumnWidth.Time,
      title: '收货日期',
      dataIndex: 'receiveTime',
      key: 'receiveTime',
      render: (value) => {
        if (!value) {
          return <Text>{PLACEHOLDER}</Text>;
        }
        return <Text>{dayjs(value).format('YYYY-MM-DD')}</Text>;
      },
    },
    {
      title: '收货仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      width: ColumnWidth.Number,
      title: '本次收货数量',
      dataIndex: 'qty',
      key: 'qty',
    },
    {
      width: ColumnWidth.Remark,
      title: '收货备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    ...(sheetType === 1
      ? [
          {
            width: ColumnWidth.Action,
            title: '关联采购入库单',
            dataIndex: 'purchaseInboundNo',
            key: 'purchaseInboundNo',
            render: (value: string, record: PrintingBillReceiveRecordVO) => {
              if (!value) {
                return <Text>{PLACEHOLDER}</Text>;
              }

              const { purchaseInboundId } = record;
              return (
                <Link onClick={() => handleToInWarehouse(purchaseInboundId)}>
                  {value}
                </Link>
              );
            },
          },
        ]
      : []),
  ] as TableColumnType<PrintingBillReceiveRecordVO>[];
};
