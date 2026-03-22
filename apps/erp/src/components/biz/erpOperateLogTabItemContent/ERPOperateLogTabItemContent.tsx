import { routerMap } from '@/router/routerMap';
import {
  OperateLogTabItemContent,
  type OperateLogTabItemContentProps,
} from '@slt/biz-ui';
import { useMemo } from 'react';

const needGlobalCostPermissionRoute = [
  // 采购
  routerMap.purchaseOrder.name, // 采购订单
  routerMap.inWarehouseManagement.name, // 采购入库单
  routerMap.procurementReturnMgmt.name, // 采购退货单
  // 销售
  // routerMap.originalOrderManagement.name, // 原始订单
  // routerMap.orderManagement.name, // 订单处理
  // routerMap.printShipment.name, // 打单发货
  routerMap.outWarehouseManagement.name, // 销售出库单
  routerMap.salesReturnedList.name, // 销售退货单
  // routerMap.afterSaleOrderList.name, // 售后订单
  // 库存
  routerMap.inventoryReportLoss.name, // 报损单
  routerMap.inventoryReportOverFlow.name, // 报溢单
  routerMap.inventoryAllotIn.name, // 调拨入库单
  routerMap.inventoryAllotOut.name, // 调拨出库单
  routerMap.inventoryGoodsPriceAdjustment.name, // 成本调价单
  routerMap.otherInWarehouse.name, // 其他入库单
  routerMap.otherOutWarehouse.name, // 其他出库单
];

/**
 * 主表下面操作日志组件
 * ERP二次封装，统一处理needGlobalCostPermission参数
 * 需求：【设置】【职员及权限】全局成本查看权限设置及控制
 * @see https://zentao.shuliantong.cn/story-view-469.html
 */
export const ERPOperateLogTabItemContent = (
  props: OperateLogTabItemContentProps,
) => {
  const { requestConfig } = props;

  const costPermissionParams = useMemo(() => {
    if (needGlobalCostPermissionRoute.includes(props.operateModule)) {
      return {
        needGlobalCostPermission: true,
      };
    }
    return {};
  }, [props.operateModule]);

  const extraParams = useMemo(() => {
    return {
      ...requestConfig?.extraParams,
      ...costPermissionParams,
    };
  }, [requestConfig?.extraParams, costPermissionParams]);

  return (
    <OperateLogTabItemContent
      {...props}
      requestConfig={{
        ...props.requestConfig,
        extraParams,
      }}
    />
  );
};
