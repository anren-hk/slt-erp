import { type YTRequest } from '@slt/net';
import type {
  FareCalcResultDTO,
  OmsSaleOrderCalcFreightParams,
  OmsSaleOrderCreateParams,
  OmsSaleOrderDetailResult,
  OmsSaleOrderPointMerchantParams,
  OmsSaleOrderQuerySaleStockDTO,
  OmsSaleOrderSplitRestoreParams,
  SaleOrderDeliveryScanDTO,
  SaleOrderImportParams,
  SaleOrderInspectMatchOrderDTO,
  SaleOrderLogisticsSettleConfirmParams,
  SaleOrderSettleLogisticsCheckPageParams,
  SaleOrderSettleLogisticsCheckSettleSumDTO,
  SaleOrderSettleLogisticsCheckUpdateParams,
  SaleOrderSettleLogisticsDTO,
} from './sale.interface';
import type {
  SaleOrderPageDTO,
  SaleOrderGoodsDetailDTO,
  SaleOrderPageQueryParams,
  OmsSaleOrderFlagModifyParams,
  OmsSaleOrderSplitParams,
  SalesOrderGetConfigRequestParams,
  SalesOrderSetConfigRequestParams,
  SalesOrderConfigRequestResponse,
  OmsSaleOrderMergeParams,
  OmsSaleOrderUpdateDeliveryMethodParams,
  OmsSaleOrderEnumsDTO,
  OmsOrderBatchGoodsChangeParams,
  SaleOrderTotalDataResponse,
  SaleOrderNotMatchGoodsPageParams,
  SaleOrderNotMatchGoodsPageDTO,
  SaleOrderNotMatchGoodsBindParams,
  SaleOrderNotMatchGoodsGenerateParams,
  SaleOrderWarehouseStockDTO,
  SaleOrderListDetailParams,
  SaleOrderStatusCountDTO,
  SaleOrderExceptionCountDTO,
  SaleOrderGoodsMarkVirtualDeliveryParams,
  SaleOrderBatchMarkVirtualDeliveryParams,
  SaleOrderLogisticsCompanyListForFareCostDTO,
  SaleOrderLogisticsTraceListDTO,
  OmsSaleOrderReissueCheckParams,
  OmsOrderBatchFormulaGoodsChangeParams,
} from './saleV2.interface';
import type { BatchOperationResultVO } from '../common.types';
import type { OmsOrderSalesActionsParams } from './order/sales/detail.interface';

export const omsSaleOrderCreate = (
  data?: OmsSaleOrderCreateParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/sale/order/create',
    data,
  };
};

export const omsSaleOrderCalcFreight = (
  data?: OmsSaleOrderCalcFreightParams,
): YTRequest<FareCalcResultDTO[]> => {
  return {
    url: '/oms/sale/order/calc/freight',
    data,
  };
};

export const omsSaleOrderDetail = (data?: {
  saleOrderId: string;
}): YTRequest<OmsSaleOrderDetailResult> => {
  return {
    url: '/oms/sale/order/detail',
    data,
  };
};

/**系统订单列表 */
export const omsSaleOrderPage = (
  data?: SaleOrderPageQueryParams,
): YTRequest<SaleOrderPageDTO[]> => {
  return {
    url: '/oms/sale/order/page',
    data,
  };
};

/**订单处理列表，表尾合计 */
export const omsSaleOrderTotalDataService = (
  data?: SaleOrderPageQueryParams,
): YTRequest<SaleOrderTotalDataResponse> => {
  return {
    url: '/oms/sale/order/total/data',
    data,
  };
};

/**系统订单-关联商品 */
export const omsSaleOrderListDetail = (
  data: SaleOrderListDetailParams,
): YTRequest<SaleOrderGoodsDetailDTO[]> => {
  return {
    url: '/oms/sale/order/list/detail',
    data,
  };
};

/**系统订单-智能审核 */
export const omsSaleOrderIntelligenceConfirm = (
  data?: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/intelligence/confirm',
    data,
  };
};

/** 系统订单-智能审核(异步) */
export const omsSaleOrderIntelligenceAsyncConfirm = (
  data?: OmsOrderSalesActionsParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/intelligence/async/confirm',
    data,
  };
};

/**系统订单-强制审核 */
export const omsSaleOrderForceConfirm = (
  data?: OmsOrderSalesActionsParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/force/confirm',
    data,
  };
};

/**系统订单-批量修改旗帜与备注 */
export const omsSaleOrderFlagModify = (
  data?: OmsSaleOrderFlagModifyParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/order/flag/modify',
    data,
  };
};

/** 系统订单-批量修改旗帜与备注(异步) */
export const omsSaleOrderFlagModifyAsync = (
  data?: OmsSaleOrderFlagModifyParams,
): YTRequest<string> => {
  return {
    url: '/oms/order/flag/modify/async',
    data,
  };
};

/**系统订单-批量订单拆分*/
export const omsSaleOrderSplit = (
  data?: OmsSaleOrderSplitParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/split',
    data,
  };
};

/**系统订单-批量订单拆分还原、合并还原*/
export const omsSaleOrderSplitRestore = (
  data?: OmsSaleOrderSplitRestoreParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/split/restore',
    data,
  };
};
/** 获取配置：如订单亏损配置 */
export const omsSaleOrderGetSystemConfig = (
  data?: SalesOrderGetConfigRequestParams,
): YTRequest<SalesOrderConfigRequestResponse> => {
  return {
    url: '/oms/business/config/get',
    data,
  };
};

/** 配置更新：如设置订单亏损配置 */
export const omsSaleOrderSetSystemConfig = (
  data?: SalesOrderSetConfigRequestParams,
): YTRequest<SalesOrderConfigRequestResponse> => {
  return {
    url: '/oms/business/config/update',
    data,
  };
};

/** 指定供应商 */
export const omsSaleOrderPointMerchant = (
  data?: OmsSaleOrderPointMerchantParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/point/merchant',
    data,
  };
};

/** 供应商是否开启极速代发 */
export const omsSaleOrderDisableProxy = (
  merchantId: string,
): YTRequest<boolean> => {
  return {
    method: 'GET',
    url: `/oms/sale/order/enable/proxy/${merchantId}`,
  };
};

/** 校验商品是否存在于当前供应商 */
export const omsSaleOrderSkuExistMerchant = (
  merchantId: string,
  skuNo: string,
): YTRequest<boolean> => {
  return {
    method: 'GET',
    url: `/oms/sale/order/sku/exist/merchant/${merchantId}/${skuNo}`,
  };
};

/** 指定供应商发货去汇总所有的明细按照skuNo*/
export const omsSaleOrderGroupBySku = (data: {
  saleOrderIds: string[];
}): YTRequest<any> => {
  return {
    url: '/oms/sale/order/group/by/sku',
    data,
  };
};

/**订单合并 */
export const omsSaleOrderMerge = (
  data?: OmsSaleOrderMergeParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/merge',
    data,
  };
};

/**修改配送方式 */
export const omsSaleOrderUpdateDeliveryMethod = (
  data?: OmsSaleOrderUpdateDeliveryMethodParams,
): YTRequest<any> => {
  return {
    url: '/oms/sale/order/update/delivery/method',
    data,
  };
};

/**订单枚举 */
export const omsSaleOrderEnumsSelectInput =
  (): YTRequest<OmsSaleOrderEnumsDTO> => {
    return {
      url: '/oms/sale/order/enums/select/input',
    };
  };

/**异常状态统计 */
export const omsSaleOrderExceptionCount = (): YTRequest<
  SaleOrderExceptionCountDTO[]
> => {
  return {
    url: '/oms/sale/order/exception/statistics',
  };
};

/**订单状态数量统计 */
export const omsSaleOrderStatusCount = (): YTRequest<
  SaleOrderStatusCountDTO[]
> => {
  return {
    url: '/oms/sale/order/status/statistics',
  };
};

/** 生成销售出库单 */
export const omsSaleOrderGenBill = (data: {
  saleOrderIdList: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/gen/bill',
    data,
  };
};

/**发货失败重试 */
export const omsSaleOrderDeliveryTaskBatchManualRetry = (data: {
  saleOrderIds?: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/delivery/task/batch/manual/retry',
    data,
  };
};

/**标记已处理 */
export const omsSaleOrderDeliveryTaskBatchManualHandling = (data: {
  saleOrderIds?: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/delivery/task/batch/manual/handling',
    data,
  };
};

/**订单导入 */
export const omsOrderImport = (data: {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
}): YTRequest<any> => {
  return {
    url: `/oms/sale/order/import`,
    data,
  };
};

/**批量换商品 */
export const omsOrderBatchGoodsChange = (
  data: OmsOrderBatchGoodsChangeParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: `/oms/sale/order/batch/goods/change`,
    data,
  };
};

/** 验货时根据物流单号查询订单 */
export const omsSaleOrderInspectMatchOrder = (data: {
  logisticsNo: string;
}): YTRequest<SaleOrderInspectMatchOrderDTO> => {
  return {
    url: '/oms/sale/order/inspect/match/order',
    data,
  };
};

/** 验货通过 */
export const omsSaleOrderInspectPass = (data: {
  saleOrderId: string;
}): YTRequest<string> => {
  return {
    url: '/oms/sale/order/inspect/pass',
    data,
  };
};

/** 物流对账-分页查询 */
export const omsSaleOrderSettleLogisticsCheckPage = (
  data?: SaleOrderSettleLogisticsCheckPageParams,
): YTRequest<SaleOrderSettleLogisticsDTO[]> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/page',
    data,
  };
};

/** 物流对账-计算运费 */
export const omsSaleOrderSettleLogisticsCheckCalculate = (
  data?: SaleOrderSettleLogisticsCheckPageParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/calculate',
    data,
  };
};

/** 物流对账-修改结算重量or结算运费 */
export const omsSaleOrderSettleLogisticsCheckUpdate = (
  data?: SaleOrderSettleLogisticsCheckUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/update',
    data,
  };
};

/** 物流对账-结算查询订单汇总 */
export const omsSaleOrderSettleLogisticsCheckSettleSum = (
  data?: SaleOrderSettleLogisticsCheckPageParams,
): YTRequest<SaleOrderSettleLogisticsCheckSettleSumDTO> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/settle/sum',
    data,
  };
};

/** 物流对账-确认结算 */
export const omsSaleOrderSettleLogisticsCheckSettleConfirm = (
  data?: SaleOrderLogisticsSettleConfirmParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/settle/confirm',
    data,
  };
};

/** 扫描发货 */
export const omsSaleOrderDeliveryScanHanding = (data: {
  logisticsNo: string;
}): YTRequest<SaleOrderDeliveryScanDTO> => {
  return {
    url: '/oms/sale/order/delivery/scan/handling',
    data,
  };
};

/** 物流对账导入 */
export const omsSaleOrderSettleLogisticsCheckImport = (
  data: SaleOrderImportParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/settle/logistics/check/import',
    data,
  };
};

/** 导入发货 */
export const omsSaleOrderDeliveryImport = (
  data: SaleOrderImportParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/import',
    data,
  };
};

/** 导入重新发货 */
export const omsSaleOrderDeliveryReImport = (
  data: SaleOrderImportParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/redelivery/import',
    data,
  };
};

/**店铺商品匹配列表 */
export const omsSaleOrderNotMatchGoodsPage = (
  data?: SaleOrderNotMatchGoodsPageParams,
): YTRequest<SaleOrderNotMatchGoodsPageDTO> => {
  return {
    url: '/oms/sale/order/not/match/goods/page',
    data,
  };
};

/**绑定商品 */
export const omsSaleOrderNotMatchGoodsBind = (
  data: SaleOrderNotMatchGoodsBindParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/not/match/goods/bind',
    data,
  };
};

/**生成本地商品 */
export const omsSaleOrderNotMatchGoodsGenerate = (
  data: SaleOrderNotMatchGoodsGenerateParams,
): YTRequest<string> => {
  return {
    url: '/oms/sale/order/not/match/goods/generate',
    data,
  };
};

/** 平台预发货 */
export const omsSaleOrderDeliveryAdvance = (data: {
  saleOrderIdList?: Array<string>;
  [property: string]: any;
}): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/batch/pre/handling',
    data,
  };
};

/** 平台预发货(异步) */
export const omsSaleOrderDeliveryAdvanceAsync = (data: {
  saleOrderIdList?: Array<string>;
  [property: string]: any;
}): YTRequest<string> => {
  return {
    url: '/oms/sale/order/delivery/batch/pre/handling/async',
    data,
  };
};

/** 拆开组合商品 */
export const omsSaleOrderBatchSplitBom = (data: {
  saleOrderIdList?: string[];
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/batch/split/bom',
    data,
  };
};

/**仓库库存 */
export const omsSaleOrderWarehouseStock = (
  orderId: string,
): YTRequest<SaleOrderWarehouseStockDTO[]> => {
  return {
    url: `/oms/sale/order/warehouse/stock/${orderId}`,
  };
};

export const omsSaleOrderBomShippingRelate = (
  goodsId: string,
): YTRequest<string[]> => {
  return {
    url: `/oms/sale/order/bom/shipping/relate/${goodsId}`,
  };
};

/**组合商品详情 */
export const omsSaleOrderBomDetail = (data: {
  saleOrderId: string;
  goodsId: string;
}): YTRequest<any> => {
  return {
    url: `/oms/sale/order/bom/detail/${data?.saleOrderId}/${data?.goodsId}`,
  };
};

/**重算策略 */
export const omsSaleOrderExecuteStrategy = (data: {
  saleOrderIdList: string[];
  strategyType: number;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/execute/strategy',
    data,
  };
};

/**查询订单下商品可用库存 */
export const omsSaleOrderQuerySaleStock = (
  saleOrderId: string,
): YTRequest<OmsSaleOrderQuerySaleStockDTO[]> => {
  return {
    url: `/oms/sale/order/query/sale/stock/${saleOrderId}`,
  };
};

/**批量标记虚拟发货 */
export const omsSaleOrderBatchMarkVirtualDelivery = (
  data: SaleOrderBatchMarkVirtualDeliveryParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/batch/mark/virtual/delivery',
    data,
  };
};

/**标记虚拟发货 */
export const omsSaleOrderGoodsMarkVirtualDelivery = (
  data: SaleOrderGoodsMarkVirtualDeliveryParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/sale/order/goods/mark/virtual/delivery',
    data,
  };
};

/**取消标记虚拟发货 */
export const omsSaleOrderGoodsCancelMarkVirtualDelivery = (
  data: SaleOrderGoodsMarkVirtualDeliveryParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/sale/order/goods/cancel/mark/virtual/delivery',
    data,
  };
};

/**物流公司运费成本 */
export const omsSaleOrderLogisticsCompanyListForFareCost = (data: {
  saleOrderId: string;
}): YTRequest<SaleOrderLogisticsCompanyListForFareCostDTO[]> => {
  return {
    url: '/oms/sale/order/logistics/company/list/for/fare/cost',
    data,
  };
};

/**物流轨迹 */
export const omsSaleOrderLogisticsTraceList = (data: {
  saleOrderId: string;
}): YTRequest<SaleOrderLogisticsTraceListDTO[]> => {
  return {
    url: '/oms/sale/order/logistics/trace/list',
    data,
  };
};

/** 一键补发校验 */
export const omsSaleOrderReissueCheck = (
  data: OmsSaleOrderReissueCheckParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/oms/sale/order/reissue/check',
    data,
  };
};

/** 一键补发执行 */
export const omsSaleOrderReissueExecute = (
  data: OmsSaleOrderReissueCheckParams,
): YTRequest<boolean> => {
  return {
    url: '/oms/sale/order/reissue/execute',
    data,
  };
};

/**批量换商品(按公式) */
export const omsOrderBatchFormulaGoodsChange = (
  data: OmsOrderBatchFormulaGoodsChangeParams,
): YTRequest<BatchOperationResultVO> => {
  return {
    url: `/oms/sale/order/batch/formula/goods/change`,
    data,
  };
};
