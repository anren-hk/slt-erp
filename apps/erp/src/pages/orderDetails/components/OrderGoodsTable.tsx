import { useState, useMemo, type LegacyRef } from 'react';
import { isNil } from 'lodash-es';
import { useDetailGoodsColumns } from './useDetailGoodsColumns';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';
import { useDetailAddGoods } from './useSaleDetailGoodsLogics';
import {
  EditableTable,
  Flex,
  LinkButton,
  type EditableTableRef,
  type RcTableReference,
} from '@slt/base-ui';
import {
  omsSaleOrderQuerySaleStock,
  type OrderData,
  type SaleOrderDetailRequest,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import {
  CreateBusinessType,
  EnableGoodsEnum,
  OrderBillBusinessType,
  ReverseOrderBillBusinessMapping,
} from '@slt/utils';
import { Permission } from '../permission';
import { OrderStatus } from '@/pages/order/orderManagement/constants';
import { OrderSystemExceptionEnum } from '../type';

interface Props {
  value?: SaleOrderDetailRequest[];
  editableTableRef: React.RefObject<EditableTableRef>;
  orderData: OrderData;
  onChange?: (value: SaleOrderDetailRequest[]) => void;
}

export const OrderGoodsTable = (props: Props) => {
  const { editableTableRef, value = [], orderData, onChange } = props;
  const {
    id,
    srcChannel,
    platformType,
    businessType,
    orderStatus,
    exceptionId,
  } = orderData || {};
  const currentBusinessType =
    ReverseOrderBillBusinessMapping[businessType || 1];
  const [currentRow, setCurrentRow] = useState({});
  const { onSelectedGoodsOrGoods, loading, onGoodsNumValidate } =
    useDetailAddGoods({
      value,
      id,
      onChange,
    });

  /**获取订单商品-可用库存 */
  const { data: goodsSaleStockList } = useQuery(
    omsSaleOrderQuerySaleStock(id),
    {
      queryOptions: {
        enabled: !!id,
      },
    },
  );

  const isEditAble = useMemo(() => {
    if (
      orderStatus === OrderStatus.WaitPay ||
      orderStatus === OrderStatus.WaitAudit ||
      (orderStatus === OrderStatus?.Exception &&
        exceptionId === OrderSystemExceptionEnum.不明确分销)
    ) {
      return true;
    }
    return false;
  }, [orderStatus, exceptionId]);
  const initBillBusinessType = useMemo(() => {
    const createBusinessType =
      ReverseOrderBillBusinessMapping[businessType || 1];
    switch (createBusinessType) {
      case CreateBusinessType.普通:
      case CreateBusinessType.供销:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.商品,
        };
      case CreateBusinessType.代销:
      case CreateBusinessType.分销:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.分销,
        };
      default:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.商品,
        };
    }
  }, [businessType]);

  const getCurrentGoodsSelectType = useMemo(() => {
    switch (businessType) {
      case OrderBillBusinessType.普通订单分销订单:
      case OrderBillBusinessType.普通订单代销订单:
      case OrderBillBusinessType.换货订单分销订单:
      case OrderBillBusinessType.换货订单代销订单:
      case OrderBillBusinessType.补发订单分销订单:
      case OrderBillBusinessType.补发订单代销订单:
      case OrderBillBusinessType.线下订单分销订单:
      case OrderBillBusinessType.线下订单代销订单:
      case OrderBillBusinessType.普通订单:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.分销,
          OrderBillBusinessType: [
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.组合,
            GoodsSkuDistributionType.分销,
          ],
        };
      case OrderBillBusinessType.换货订单供销订单:
      case OrderBillBusinessType.补发订单供销订单:
      case OrderBillBusinessType.普通订单供销订单:
      case OrderBillBusinessType.线下订单供销订单:
      case OrderBillBusinessType.线下订单:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.商品,
          OrderBillBusinessType: [
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.组合,
            GoodsSkuDistributionType.分销,
          ],
        };
      default:
        return {
          initOrderBillBusinessType: GoodsSkuDistributionType.商品,
          OrderBillBusinessType: [
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.组合,
          ],
        };
    }
  }, [businessType]);

  /**查询订单记录的组合商品明细
   * 1、普通、供销订单；
   * 2、发货中、已发货；
   */
  const isOrderCombinedGoodsDetail = useMemo(() => {
    return (
      !isNil(businessType) &&
      [1, 2, 3, 4, 5, 8, 11, 14].includes(businessType) &&
      !isNil(orderStatus) &&
      [OrderStatus.Delivering, OrderStatus.Delivered].includes(orderStatus)
    );
  }, [businessType, orderStatus]);

  const { columns } = useDetailGoodsColumns({
    createBusinessType: getCurrentGoodsSelectType,
    saleOrderId: id,
    onChange,
    value,
    currentRow,
    isEditAble,
    srcChannel,
    platformType,
    isOrderCombinedGoodsDetail,
    onGoodsNumValidate,
    initBillBusinessType: initBillBusinessType.initOrderBillBusinessType,
  });

  const dataSource = useMemo(() => {
    if (value?.length && goodsSaleStockList?.length) {
      return value.map((item) => {
        const result = goodsSaleStockList.find(
          (item2) => item.id === item2.saleOrderDetailId,
        );
        return {
          ...item,
          saleInventoryNum: result?.saleInventoryNum, //可用库存
        };
      });
    }
    return value;
  }, [goodsSaleStockList, value]);

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      {isEditAble ? (
        <Flex className="w-full gap-sm" justify="space-between">
          <Flex gap={8}>
            <AddGoodsSkuModal
              title="商品选择"
              tableId="addOrderNormal"
              distributionTypes={
                getCurrentGoodsSelectType.OrderBillBusinessType
              }
              initialDistributionType={
                initBillBusinessType.initOrderBillBusinessType
              }
              showSupplierSearchColumns={
                currentBusinessType === CreateBusinessType.分销 ||
                currentBusinessType === CreateBusinessType.代销
                  ? false
                  : true
              }
              selectionType="checkbox"
              trigger={(onClick) => {
                return (
                  <LinkButton
                    sceneType="add"
                    authId={Permission.AddGoods}
                    onClick={onClick}
                  >
                    添加商品
                  </LinkButton>
                );
              }}
              onOk={(list) => onSelectedGoodsOrGoods(list, 'goods')}
            />

            <AddGoodsSkuModal
              title="商品选择"
              tableId="addOrderGift"
              distributionTypes={
                getCurrentGoodsSelectType.OrderBillBusinessType
              }
              showSupplierSearchColumns={
                currentBusinessType === CreateBusinessType.分销 ||
                currentBusinessType === CreateBusinessType.代销
                  ? false
                  : true
              }
              extraParams={{
                enable: EnableGoodsEnum.启用,
              }}
              initialDistributionType={
                initBillBusinessType.initOrderBillBusinessType
              }
              selectionType="checkbox"
              trigger={(onClick) => {
                return (
                  <LinkButton
                    sceneType="add"
                    authId={Permission.AddGift}
                    onClick={onClick}
                  >
                    添加赠品
                  </LinkButton>
                );
              }}
              onOk={(list) => onSelectedGoodsOrGoods(list, 'gift')}
            />
          </Flex>
        </Flex>
      ) : null}
      <EditableTable
        columnsSetting={false}
        resizableHeader
        showIndex
        id="orderDetailsGoodsTable"
        rowKey="id"
        ref={
          editableTableRef as unknown as LegacyRef<RcTableReference> | undefined
        }
        columns={columns}
        dataSource={dataSource}
        loading={loading || false}
        pagination={false}
        onRow={(record) => {
          return {
            onClick: () => {
              setCurrentRow(record);
            },
          };
        }}
        scroll={{ y: 300, x: '100%' }}
        virtual={false}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        // handleSave={handleSave}
      />
    </Flex>
  );
};
