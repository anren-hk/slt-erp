import { ColumnWidth, Typography, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { AddressCascader } from '@slt/biz-ui';
import {
  type BasicGoodsPageSkuDTO,
  type PrintingBillReceiveAddressDetailRequest,
  type PrintingPackageCraftRequest,
  type PrintingPackageInfoRequest,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

const { Text } = Typography;

export const anchorItems = [
  {
    key: 'baseInfo',
    href: '#baseInfo',
    title: '基本信息',
  },
  {
    key: 'goodsDetail',
    href: '#goodsDetail',
    title: '商品明细',
  },
  {
    key: 'printingDemand',
    href: '#printingDemand',
    title: '印刷要求',
  },
  {
    key: 'printingPackageInfoList',
    href: '#printingPackageInfoList',
    title: '印装信息',
  },
  {
    key: 'printingPackageCraftList',
    href: '#printingPackageCraftList',
    title: '印刷工艺',
  },
  {
    key: 'printingReceiveAddressDetailList',
    href: '#printingReceiveAddressDetailList',
    title: '收货地址',
  },
  {
    key: 'printingBillAttachmentList',
    href: '#printingBillAttachmentList',
    title: '单据附件',
  },
];

/** 商品明细 */
export const goodDetailTableColumns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
  {
    width: ColumnWidth.Action,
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
    render: (text) => {
      if (!text) {
        return <Text>{PLACEHOLDER}</Text>;
      }
      if (typeof text === 'object') {
        const value = text.format('YYYY-MM');
        return <Text>{value}</Text>;
      }
      return <Text>{text}</Text>;
    },
  },
  {
    width: ColumnWidth.Action,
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

/** 印装信息 */
export const printingDetailTableColumns: TableColumnType<PrintingPackageInfoRequest>[] =
  [
    {
      title: '印装次数',
      dataIndex: 'order',
      key: 'order',
    },
    {
      title: '码数',
      dataIndex: 'pageNum',
      key: 'pageNum',
    },
    {
      title: '正反用色',
      dataIndex: 'bothSidesColor',
      key: 'bothSidesColor',
    },
    {
      title: '开数',
      dataIndex: 'openNum',
      key: 'openNum',
    },
    {
      title: '印法',
      dataIndex: 'printingMethod',
      key: 'printingMethod',
    },
    {
      title: '用纸类型',
      dataIndex: 'paperType',
      key: 'paperType',
    },
    {
      width: ColumnWidth.Action,
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];

/** 印刷工艺 */
export const printingCraftTableColumns: TableColumnType<PrintingPackageCraftRequest>[] =
  [
    {
      title: '工艺要求',
      dataIndex: 'craftRequire',
      key: 'craftRequire',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: '数量',
      dataIndex: 'qyt',
      key: 'qyt',
    },
    {
      width: ColumnWidth.Action,
      title: '工艺备注',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];

/** 收货地址 */
export const getAddressTableColumns =
  (): TableColumnType<PrintingBillReceiveAddressDetailRequest>[] => {
    return [
      {
        title: '联系人',
        dataIndex: 'contact',
        key: 'contact',
      },
      {
        width: ColumnWidth.Phone,
        title: '联系电话',
        dataIndex: 'mobile',
        key: 'mobile',
      },
      {
        width: ColumnWidth.Action,
        title: '省市区街道',
        dataIndex: 'address',
        key: 'address',
        render: (value: CommonRecord[]) => {
          const labels = value.map((item) => item.label).join('/');
          return labels;
        },
      },
      {
        width: ColumnWidth.Action,
        title: '详细地址',
        dataIndex: 'detailAddress',
        key: 'detailAddress',
      },
      {
        width: ColumnWidth.Action,
        title: '收货数量',
        dataIndex: 'qty',
        key: 'qty',
      },
      {
        width: ColumnWidth.Action,
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
      },
    ];
  };
