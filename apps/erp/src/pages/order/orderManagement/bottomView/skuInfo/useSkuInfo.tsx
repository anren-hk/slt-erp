import { useCallback, useEffect, useState, useMemo } from 'react';
import { isNil } from 'lodash-es';
import { useMutation } from '@slt/net-query';
import {
  omsOrderDetailCancelTermination,
  omsOrderDetailTermination,
  omsSaleOrderListDetail,
  type SaleOrderGoodsDetailDTO,
} from '@slt/services';
import { useOrderContext } from '../../context/PageContext';
import { Modal, msgSuccess, useAuthProps } from '@slt/base-ui';
import { OrderBillBusinessType } from '@slt/utils';
import { useDetailAddGoods } from '@/pages/orderDetails/components/useSaleDetailGoodsLogics';
import { GoodsSkuDistributionType } from '@/components/biz';
import { OrderStatus } from '../../constants';

export const useSkuInfo = () => {
  const [dataSource, setDataSource] = useState<SaleOrderGoodsDetailDTO[]>([]);

  const { hasAuth } = useAuthProps({
    authId: '2073',
  });

  const { selectedRow, onReload: reloadMainTable } = useOrderContext();
  const { id, businessType, orderStatus } = selectedRow || {};

  const { mutate: querySaleOrderSkuList, isMutating: isLoading } = useMutation(
    omsSaleOrderListDetail,
  );
  const { mutate: onTermination } = useMutation(omsOrderDetailTermination);
  const { mutate: onCancelTermination } = useMutation(
    omsOrderDetailCancelTermination,
  );

  const getDataSource = useCallback(
    async (saleOrderId: string) => {
      const params = {
        saleOrderId,
      };
      const res = await querySaleOrderSkuList(params);
      if (res.success && res.data) {
        setDataSource(res.data);
      }
    },
    [querySaleOrderSkuList],
  );

  const onReload = useCallback(
    (refreshMainTable = true) => {
      id && void getDataSource(id);
      refreshMainTable && reloadMainTable();
    },
    [getDataSource, id, reloadMainTable],
  );

  useEffect(() => {
    if (id) {
      void getDataSource(id);
    } else {
      setDataSource([]);
    }
  }, [getDataSource, id]);

  const {
    onDeleteGoodsInfo,
    onChangeDetailGoods,
    onChangeGoodsInfo,
    onGoodsNumValidate,
    onMarkVirtualDelivery,
  } = useDetailAddGoods<SaleOrderGoodsDetailDTO>({
    id: id as string,
    onReload,
    value: dataSource,
  });

  const orderBillBusinessType = useMemo(() => {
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
  //终止/取消终止发货
  const onTerminateOrCancelDeliverGoods = useCallback(
    (goodsId: string, status: boolean) => {
      Modal.confirm({
        title: '提示',
        content: `是否确认${status ? '终止发货' : '取消终止发货'}？`,
        onOk: async () => {
          const params = {
            saleOrderId: id,
            saleOrderDetailId: goodsId,
          };
          const res =
            status === false
              ? await onCancelTermination(params)
              : await onTermination(params);
          if (res.success) {
            msgSuccess(
              `${status === false ? '取消终止发货' : '终止发货'}` + '成功',
            );
            onReload();
          }
        },
      });
    },
    [id, onCancelTermination, onReload, onTermination],
  );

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

  return {
    hasAuth,
    orderStatus,
    isLoading,
    dataSource,
    businessType,
    orderBillBusinessType,
    isOrderCombinedGoodsDetail,
    onTerminateOrCancelDeliverGoods,
    onDeleteGoodsInfo,
    onChangeDetailGoods,
    onChangeGoodsInfo,
    onReload,
    onGoodsNumValidate,
    onMarkVirtualDelivery,
  };
};
