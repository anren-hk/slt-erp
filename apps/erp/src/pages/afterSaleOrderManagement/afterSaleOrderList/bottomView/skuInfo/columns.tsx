import { CombinedGoodsModal, TextItemEdit } from '@/components/biz';
import { GiftTag } from '@/pages/order/components/giftTag/GiftTag';
import type { EditableTableProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Typography,
  inputNumberProps,
  Tag,
} from '@slt/base-ui';
import type {
  SaleOrderDetailRequest,
  AfterSaleOrderDetailVO,
  AfterSaleOrderDetailDTO,
} from '@slt/services';
import { AfterSalesDetailBusinessTypeColor } from '../../../types';
import {
  AfterSalesDetailBusinessType,
  enumToOptions,
  maxInputDecimal,
} from '@slt/utils';
import { ReturnedStatus } from '../../../afterSaleOrderDetail/type';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import { canEditAfterSaleAmount } from '../../../utils';
export const getColumns = (props: {
  onChangeGoodsInfo: (
    e: React.FocusEvent<HTMLInputElement>,
    currentRow: SaleOrderDetailRequest,
  ) => void;
  currentRow: SaleOrderDetailRequest;
  returnStatus?: ReturnedStatus;
  hasAuth: boolean;
  afterSaleBillSelectRow: AfterSaleOrderDetailDTO;
}): EditableTableProps<AfterSaleOrderDetailVO>['columns'] => {
  const {
    onChangeGoodsInfo,
    currentRow,
    returnStatus,
    hasAuth,
    afterSaleBillSelectRow,
  } = props;
  return [
    {
      width: 'rowIndex',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      needExport: false,
      render: (_, idx?: number) => (
        <Typography.Text className="w-full text-center">
          {(idx || 0) + 1}
        </Typography.Text>
      ),
    },
    {
      width: ColumnWidth.Action,
      title: '标记',
      dataIndex: 'detailOrderMark',
      key: 'detailOrderMark',
      render: (record) => {
        const { orderMarkList } = record ?? {};
        return <OrderMarkTag orderMarkList={orderMarkList} />;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      editable: false,
      render: (record) => {
        const { goodsName, giftFlag, combine, goodsId } = record || {};
        return (
          <Flex align="center">
            <GiftTag show={!!giftFlag} />
            {combine ? <CombinedGoodsModal id={goodsId} /> : null}
            <Typography.Text ellipsis title={goodsName}>
              {goodsName}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '图片',
      dataIndex: 'goodsPic',
      key: 'goodsPic',
      editable: false,
      render: (record) => {
        const { goodsPic } = record || {};
        return goodsPic ? <GoodsImage src={goodsPic} size="small" /> : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsCode',
      key: 'goodsCode',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格',
      dataIndex: 'skuName',
      key: 'skuName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
      editable: false,
    },
    {
      width: ColumnWidth.Number,
      title: '定价',
      dataIndex: 'pricingPrice',
      key: 'pricingPrice',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '类型',
      dataIndex: 'refundTypeCaption',
      key: 'refundTypeCaption',
      editable: false,
      render: (record) => {
        const { refundType } = record;
        return (
          <Tag
            color={
              AfterSalesDetailBusinessTypeColor[
                refundType as AfterSalesDetailBusinessType
              ]
            }
          >
            {
              enumToOptions(AfterSalesDetailBusinessType).find(
                (el) => el?.value === refundType,
              )?.label
            }
          </Tag>
        );
      },
    },
    {
      title: '申请数量',
      width: ColumnWidth.Remark,
      key: 'applyNum',
      editable: false,
    },
    {
      title: '应退金额',
      width: ColumnWidth.Remark,
      key: 'refundAmount',
      editable: false,
    },
    {
      title: '售后单价',
      width: ColumnWidth.Remark,
      key: 'price',
      editable: false,
    },
    {
      title: '售后金额',
      key: 'amount',
      width: 120,
      valueType: 'plainText',
      render: (record: AfterSaleOrderDetailVO) => {
        const { amount } = record;
        return (
          <TextItemEdit
            value={amount || ''}
            extraParams={{
              afterSaleOrderIdList: [record?.id],
              returnLogisticsName: record?.returnLogisticsName,
            }}
            isEditAble={
              hasAuth &&
              canEditAfterSaleAmount({
                returnStatus: afterSaleBillSelectRow?.returnStatus,
                afterSaleType: afterSaleBillSelectRow?.afterSaleType,
                reissueSaleOrderId: afterSaleBillSelectRow?.reissueSaleOrderId,
                businessType: afterSaleBillSelectRow?.businessType,
                afterSaleStatus: afterSaleBillSelectRow?.afterSaleStatus,
              })
                ? true
                : false
            }
            customSave={(v: CommonRecord) => {
              onChangeGoodsInfo(
                {
                  target: {
                    value: `${v.amount}`,
                    id: 'amount',
                  },
                } as React.FocusEvent<HTMLInputElement>,
                record as unknown as SaleOrderDetailRequest,
              );
              return Promise.resolve(true);
            }}
            textClassName="text-description"
            configForm={{
              type: 'inputNumber',
              fieldProps: {
                ...inputNumberProps.price,
                min: 0,
                max: maxInputDecimal,
                placeholder: '退款金额',
              },
              formItemProps: {
                name: 'amount',
              },
            }}
          />
        );
      },
    },
    {
      title: '实收数量',
      width: ColumnWidth.Remark,
      key: 'receiveRealNum',
      editable: hasAuth,
      fieldProps: {
        ...inputNumberProps.int,
        min: 0,
        onBlur: (v: React.FocusEvent<HTMLInputElement>) => {
          onChangeGoodsInfo(v, currentRow);
        },
      },
      formItemProps: {
        initialValue: 0,
        disabledFunc: () => {
          return returnStatus !== ReturnedStatus.SellerNotGoods;
        },
      },
    },
    {
      title: '正品实收',
      width: ColumnWidth.Number,
      key: 'zpReceiveRealNum',
      editable: false,
    },
    {
      title: '次品实收',
      width: ColumnWidth.Number,
      key: 'cpReceiveRealNum',
      editable: false,
    },
    {
      title: '销售单价',
      width: ColumnWidth.Remark,
      key: 'salePrice',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '采购单价',
      dataIndex: 'purchasePrice',
      key: 'purchasePrice',
      editable: false,
    },
  ];
};

export const summaryData = [
  {
    key: 'applyNum',
  },
  {
    key: 'refundAmount',
    needDecimals: 2,
  },
  {
    key: 'amount',
    needDecimals: 2,
  },
  {
    key: 'receiveRealNum',
  },
];
