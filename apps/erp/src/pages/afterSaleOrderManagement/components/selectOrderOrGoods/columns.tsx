import { GoodsGiftTag, VirtualDeliveryTag } from '@/components/base';
import { CombinedGoodsModal } from '@/components/biz';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Space,
  Tag,
  Typography,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  tmsUserLogisticsSelectList,
} from '@slt/services';
import { enumToOptions } from '@slt/utils';
import { OrderBillBusinessTypeMap } from '../../constants';
import {
  OrderStatus,
  OrderStatusColor,
} from '@/pages/order/orderManagement/constants';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const getColumns = (props: {
  linkTo?: (id: string) => void;
}): TableColumnType<CommonRecord>[] => {
  const { linkTo } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'id',
      key: 'id',
      batchCopy: true,
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      batchCopy: true,
      render: (value) => {
        return value ? (
          <Typography.Paragraph copyable className="!mb-0">
            {value}
          </Typography.Paragraph>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
      render: (value, record) => {
        return value ? (
          <Typography.Text copyable>{value}</Typography.Text>
        ) : null;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Action,
      title: '买家账号',
      dataIndex: 'buyerNick',
      key: 'buyerNick',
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
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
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
            <Typography.Paragraph className="!mb-0">
              {value}
            </Typography.Paragraph>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '卖家备注',
      dataIndex: 'sellerWords',
      key: 'sellerWords',
      render: (value, record) => {
        const { sellerFlagKv } = record;
        return (
          <Flex align="center" gap={2}>
            <Typography.Text
              title={value}
              className="!mb-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
            >
              {value}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '付款时间',
      dataIndex: 'payTime',
      key: 'payTime',
    },
    {
      width: ColumnWidth.Remark,
      title: '商家实收',
      dataIndex: 'sellerActualReceiveAmount',
      key: 'sellerActualReceiveAmount',
    },
    {
      width: ColumnWidth.Remark,
      title: '采购金额',
      dataIndex: 'purchasePayAmount',
      key: 'purchasePayAmount',
      render: (_, record) => {
        return record?.saleOrderFinanceVO?.purchasePayAmount;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流公司',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      render: (value) => {
        return value ? (
          <Typography.Paragraph copyable className="!mb-0">
            {value}
          </Typography.Paragraph>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '订单状态',
      dataIndex: 'orderStatusCaption',
      key: 'orderStatusCaption',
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
            {OrderStatus.Exception === orderStatus && exceptionName
              ? `（${exceptionName}）`
              : null}
          </Tag>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '线上交易状态',
      dataIndex: 'mallOrderStatusCaption',
      key: 'mallOrderStatusCaption',
    },

    {
      width: ColumnWidth.Time,
      title: '业务类型',
      dataIndex: 'businessType',
      key: 'businessType',
      render: (val) => {
        const businessType = val;
        return (
          <>
            {enumToOptions(OrderBillBusinessTypeMap).find(
              (el) => el?.value === businessType,
            )?.label || '-'}
          </>
        );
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
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '线上交易单号',
        name: 'extOriginalIdList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '原始订单号',
        name: 'sourceExtOriginalIdList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '内部订单号',
        name: 'saleOrderIdList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '买家账号',
        name: 'buyerNickList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'receiveMobileList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '收货人',
        name: 'receiveNameList',
      },
    },
    {
      key: 'shopIdList',
      type: 'shopSelect',
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择店铺',
        fieldNames: { label: 'key', value: 'value' },
      },
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '规格编码',
        name: 'includeSkuCodeList',
      },
    },
    {
      type: 'logisticsCompanySelect',
      fieldProps: {
        mode: 'multiple',
        request: tmsUserLogisticsSelectList,
      },
      formItemProps: {
        label: '物流公司',
        name: 'logisticsIdList',
      },
    },
    {
      type: 'supplierSelect',
      fieldProps: {
        fieldNames: { label: 'key', value: 'value' },
        request: basicSupplierMerchantSelectInput,
        mode: 'multiple',
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
    },
    {
      type: 'clientSelect',
      fieldProps: {
        fieldNames: { label: 'key', value: 'value' },
        mode: 'multiple',
        request: basicDistributorMerchantSelectInput,
      },
      formItemProps: {
        label: '分销商',
        name: 'distributorIdList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '发货物流单号',
        name: 'logisticsNoList',
      },
    },
  ];
};
export const getGoodsColumns = (props: {
  expandColumn?: TableColumnType<CommonRecord>;
  costVisible: boolean;
}): TableColumnType<SaleBillDetailDTO>[] => {
  const { expandColumn, costVisible } = props;
  return [
    ...(expandColumn
      ? ([expandColumn] as TableColumnType<SaleBillDetailDTO>[])
      : []),
    {
      width: 60,
      title: '序号',
      key: 'rowIndex',
      render: (_, _row, idx?: number) => (idx ?? 0) + 1,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      render: (value, record) => {
        const {
          giftFlag = false,
          combine,
          goodsId,
          virtualDelivery,
        } = record || {};
        return (
          <Flex align="center text-ellipsis">
            {virtualDelivery ? <VirtualDeliveryTag className="mr-xxs" /> : null}
            {giftFlag ? <GoodsGiftTag /> : null}
            {combine ? <CombinedGoodsModal id={goodsId} /> : null}
            <Typography.Text ellipsis title={value} className="!mb-0">
              {value}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.RowIndex,
      title: '图片',
      dataIndex: 'shopName',
      key: 'shopName',
      render: (value, record) => {
        const { goodsPic } = record;
        return (
          <Flex align="center">
            {goodsPic ? (
              <GoodsImage
                src={goodsPic}
                size="small"
                wrapperClassName="mr-xxs"
              />
            ) : null}
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
      render: (_: unknown, record: any) => {
        const { afterSaleOrderIdStr, skuName } = record;
        return (
          <Flex gap={4}>
            {/* <GoodsImage size="small" key={skuImg} src={skuImg} /> */}
            <Typography.Text>{skuName || '-'}</Typography.Text>
            <Typography.Text style={{ display: 'none' }}>
              {afterSaleOrderIdStr || '-'}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
    },
    {
      width: ColumnWidth.Remark,
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
    },
    {
      width: ColumnWidth.Number,
      title: '定价',
      dataIndex: 'pricingPrice',
      key: 'pricingPrice',
    },
    {
      width: ColumnWidth.Remark,
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
    },
    {
      width: ColumnWidth.RowIndex,
      title: '数量',
      dataIndex: 'goodsNum',
      key: 'goodsNum',
    },
    {
      width: ColumnWidth.Phone,
      title: '销售单价',
      dataIndex: 'price',
      key: 'price',
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Phone,
        title: '采购单价',
        dataIndex: 'purchasePrice',
        key: 'purchasePrice',
      },
      costVisible,
    ),
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: '采购金额',
        dataIndex: 'purchaseAmount',
        key: 'purchaseAmount',
      },
      costVisible,
    ),
  ];
};
