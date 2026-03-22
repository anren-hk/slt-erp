import type { GoodsSkuDistributionType } from '@/components/biz';
import { AddGoodsSkuModal, CombinedGoodsModal } from '@/components/biz';
import { GiftTag } from '@/pages/order/components/giftTag/GiftTag';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import type { EditableTableProps } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Space,
  TableOperationGroup,
  Typography,
  inputNumberProps,
} from '@slt/base-ui';
import type {
  BasicGoodsPageSkuDTO,
  SaleOrderGoodsDetailDTO,
} from '@slt/services';
import { EnableGoodsEnum, OrderSourceTypeEnum } from '@slt/utils';
import { OrderStatus } from '../../constants';
import { ShopGoodsMapping } from '../components/shopGoodsMapping/ShopGoodsMapping';
import { isEmpty, isNil } from 'lodash-es';
import { authIdsMap } from '@/constants/authIds';
import { goodsNumFieldName } from '@/pages/orderDetails/components/useSaleDetailGoodsLogics';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const getColumns = (props: {
  /**是否有编辑权限 */
  hasAuth?: boolean;
  /** 成本查看权限 */
  costVisible: boolean;
  /**查询订单记录的组合商品明细 */
  isOrderCombinedGoodsDetail?: boolean;
  /**订单状态 */
  orderStatus?: number;
  onTerminateOrCancelDeliverGoods: (id: string, status: boolean) => void;
  onDeleteGoodsInfo: (record: SaleOrderGoodsDetailDTO) => Promise<void>;
  onChangeGoodsInfo: (
    e: React.FocusEvent<HTMLInputElement>,
    currentRow: SaleOrderGoodsDetailDTO,
  ) => Promise<void>;
  currentRow?: SaleOrderGoodsDetailDTO;
  onChangeDetailGoods: (
    list: BasicGoodsPageSkuDTO[],
    record: SaleOrderGoodsDetailDTO,
    isGift: boolean,
  ) => Promise<void>;
  orderBillBusinessType: {
    initOrderBillBusinessType: GoodsSkuDistributionType;
    OrderBillBusinessType: GoodsSkuDistributionType[];
  };
  onReload: (refreshMainTable?: boolean) => void;
  /**换商品，一换多时数量必填*/
  onGoodsNumValidate?: (list?: BasicGoodsPageSkuDTO[]) => boolean;
  onMarkVirtualDelivery: (
    record: SaleOrderGoodsDetailDTO,
    cancelMark?: boolean,
  ) => void;
}): EditableTableProps<SaleOrderGoodsDetailDTO>['columns'] => {
  const {
    hasAuth = true,
    costVisible,
    orderStatus,
    currentRow,
    orderBillBusinessType,
    isOrderCombinedGoodsDetail = false,
    onTerminateOrCancelDeliverGoods,
    onDeleteGoodsInfo,
    onChangeDetailGoods,
    onChangeGoodsInfo,
    onReload,
    onGoodsNumValidate,
    onMarkVirtualDelivery,
  } = props || {};

  /**发货中、已发货、已取消、支付中状态不可操作 */
  const showAction = orderStatus
    ? ![
        OrderStatus.Delivering,
        OrderStatus.Delivered,
        OrderStatus.Cancel,
        OrderStatus.ProcessingPayment,
      ].includes(orderStatus)
    : false;

  return [
    {
      width: 'rowIndex',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      editable: false,
      needExport: false,
      render: (_, idx?: number) => (
        <Typography.Text className="w-full text-center">
          {(idx || 0) + 1}
        </Typography.Text>
      ),
    },
    {
      width: ColumnWidth.Remark,
      title: '标记',
      dataIndex: 'orderMark',
      key: 'orderMark',
      editable: false,
      render: (record) => {
        const { orderMarkList } = record || {};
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
        const { goodsName, giftFlag, combine, goodsId, saleOrderId } =
          record || {};
        return (
          <Flex align="center">
            <GiftTag show={!!giftFlag} />
            {combine ? (
              <CombinedGoodsModal
                id={goodsId}
                saleOrderId={saleOrderId}
                isOrderCombinedGoodsDetail={isOrderCombinedGoodsDetail}
              />
            ) : null}
            <Typography.Text ellipsis title={goodsName}>
              {goodsName}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '供应商',
      dataIndex: 'supplierName',
      key: 'supplierName',
      editable: false,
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
      title: '规格',
      dataIndex: 'skuName',
      key: 'skuName',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '规格编码',
      dataIndex: 'skuCode',
      key: 'skuCode',
      editable: false,
      render: (record) => {
        const { skuCode, showBindFlag, platformSkuId, srcChannel } =
          record || {};
        return (
          <Space>
            {skuCode ? (
              <Typography.Text title={skuCode}>{skuCode}</Typography.Text>
            ) : (
              '-'
            )}
            {showBindFlag && srcChannel !== OrderSourceTypeEnum['奇门推送'] ? (
              <ShopGoodsMapping
                platformSkuId={platformSkuId}
                showBtn={false}
                onReload={onReload}
              />
            ) : null}
          </Space>
        );
      },
    },
    {
      title: 'ISBN',
      width: ColumnWidth.Remark,
      key: 'isbn',
      dataIndex: 'isbn',
      editable: false,
    },
    {
      title: '出版社',
      width: ColumnWidth.Remark,
      key: 'publisherName',
      dataIndex: 'publisherName',
      editable: false,
    },
    {
      title: '定价',
      width: ColumnWidth.Remark,
      key: 'pricingPrice',
      dataIndex: 'pricingPrice',
      editable: false,
    },
    {
      title: '品牌',
      width: ColumnWidth.Remark,
      key: 'brandName',
      dataIndex: 'brandName',
      editable: false,
    },
    {
      title: '商品备注',
      width: ColumnWidth.Remark,
      key: 'goodsRemarks',
      dataIndex: 'goodsRemarks',
      editable: false,
    },
    {
      title: '数量',
      width: ColumnWidth.Remark,
      key: 'goodsNum',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.int,
        min: 1,
        onBlur: (v: React.FocusEvent<HTMLInputElement>) => {
          if (!isEmpty(currentRow)) {
            void onChangeGoodsInfo(v, currentRow);
          }
        },
      },
      formItemProps: {
        disabledFunc: (record) => {
          return (
            (!isNil(record?.refundStatus) && record?.refundStatus > 0) ||
            !hasAuth ||
            !showAction
          );
        },
      },
    },
    {
      title: '销售单价',
      width: ColumnWidth.Remark,
      key: 'price',
      valueType: 'inputNumberUnitPrice',
      fieldProps: {
        min: 0,
        onBlur: (v: React.FocusEvent<HTMLInputElement>) => {
          if (!isEmpty(currentRow)) {
            void onChangeGoodsInfo(v, currentRow);
          }
        },
      },
      formItemProps: {
        disabledFunc: (record) => {
          return (
            (!isNil(record?.refundStatus) && record?.refundStatus > 0) ||
            !hasAuth ||
            !showAction
          );
        },
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '原销售价',
      dataIndex: 'originalPrice',
      key: 'originalPrice',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品优惠',
      dataIndex: 'singleDisCountAmount',
      key: 'singleDisCountAmount',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '整单优惠分摊',
      dataIndex: 'discountAmount',
      key: 'discountAmount',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '销售金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      editable: false,
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: '采购单价',
        dataIndex: 'purchasePrice',
        key: 'purchasePrice',
        editable: false,
      },
      costVisible,
    ),
    createCostAuthColumn(
      {
        width: ColumnWidth.Remark,
        title: '采购金额',
        dataIndex: 'purchaseAmount',
        key: 'purchaseAmount',
        editable: false,
      },
      costVisible,
    ),
    {
      width: ColumnWidth.Remark,
      title: '线上子订单状态',
      dataIndex: 'platformOrderStatusCaption',
      key: 'platformOrderStatusCaption',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '退款状态',
      dataIndex: 'refundStatusCaption',
      key: 'refundStatusCaption',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品名称',
      dataIndex: 'platformGoodsName',
      key: 'platformGoodsName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品编码',
      dataIndex: 'platformGoodsCode',
      key: 'platformGoodsCode',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品规格',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺规格编码',
      dataIndex: 'platformSkuCode',
      key: 'platformSkuCode',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺商品ID',
      dataIndex: 'platformGoodsId',
      key: 'platformGoodsId',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
      editable: false,
    },
    {
      width: ColumnWidth.Time,
      title: '截止发货时间',
      dataIndex: 'deadlineDeliveryTime',
      key: 'deadlineDeliveryTime',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '商城扣费',
      dataIndex: 'changeAmount',
      key: 'changeAmount',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '达人名称',
      dataIndex: 'talentName',
      key: 'talentName',
      editable: false,
    },
    {
      width: ColumnWidth.Remark,
      title: '达人ID',
      dataIndex: 'talentId',
      key: 'talentId',
      editable: false,
    },
    {
      width: ColumnWidth.BillNo,
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      editable: false,
      fixed: showAction ? 'right' : false,
      render: (record) => {
        const { id, status, giftFlag } = record || {};
        const title = giftFlag ? '赠品' : '商品';
        return showAction ? (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      onTerminateOrCancelDeliverGoods(id, !!status);
                    }}
                  >
                    {status ? '终止发货' : '取消终止'}
                  </Typography.Link>
                ),
                key: '1',
                show: true,
                authId: status ? '2068' : '2069',
              },
              {
                label: (
                  <AddGoodsSkuModal
                    title={`${title}选择`}
                    tableId="skuGoodsList"
                    extraParams={{
                      enable: EnableGoodsEnum.启用,
                    }}
                    distributionTypes={
                      orderBillBusinessType.OrderBillBusinessType
                    }
                    initialDistributionType={
                      orderBillBusinessType.initOrderBillBusinessType
                    }
                    selectionType={giftFlag ? 'radio' : 'checkbox'}
                    trigger={(onClick) => {
                      return (
                        <Typography.Link onClick={onClick}>
                          换{title}
                        </Typography.Link>
                      );
                    }}
                    onOk={(list) =>
                      onChangeDetailGoods(list, record, !!giftFlag)
                    }
                    goodsNumAttr={{
                      goodsNumFieldName,
                      showGoodsNumInput: !giftFlag,
                      goodsNumIsRequired: false,
                      onGoodsNumValidate,
                    }}
                  />
                ),
                key: '2',
                show: true,
                authId: '2070',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      void onMarkVirtualDelivery(
                        record,
                        record?.virtualDelivery,
                      );
                    }}
                  >
                    {record?.virtualDelivery ? '取消虚拟发货' : '标记虚拟发货'}
                  </Typography.Link>
                ),
                key: '3',
                show: true,
                authId: authIdsMap.order.markVirtualDelivery,
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      void onDeleteGoodsInfo(record);
                    }}
                  >
                    删除
                  </Typography.Link>
                ),
                key: '4',
                show: true,
                authId: '2067',
              },
            ]}
          />
        ) : (
          '-'
        );
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'goodsNum',
  },
  {
    key: 'singleDisCountAmount',
    needDecimals: 2,
  },
  {
    key: 'discountAmount',
    needDecimals: 2,
  },
  {
    key: 'totalAmount',
    needDecimals: 2,
  },
  {
    key: 'purchaseAmount',
    needDecimals: 2,
  },
  {
    key: 'changeAmount',
    needDecimals: 2,
  },
];
