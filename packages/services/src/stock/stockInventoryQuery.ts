import type {
  DeliverDetailListParams,
  InventoryBusinessChangeVO,
  InventoryBusinessStockParams,
  InventoryChangeBeforeDataDTO,
  InventoryChangeTotalDataDTO,
  InventoryInfoTotalDataDTO,
  SaleDetailListParams,
  SelectTypeDTO,
  SpecificationDimensionParams,
  SpecificationDimensionTableListDTO,
  StockDeliverDetailVO,
  StockSaleDetailVO,
} from './stockInventoryQuery.type';
import type { YTRequest } from '@slt/net';

/**库存查询list */
export const inventoryQueryInfoList = (
  data?: SpecificationDimensionParams,
): YTRequest<SpecificationDimensionTableListDTO> => {
  return {
    url: '/stock/stock/query/page/data',
    data,
  };
};

/**库存查询合计数据 */
export const inventoryInfoTotalData = (
  data?: SpecificationDimensionParams,
): YTRequest<InventoryInfoTotalDataDTO> => {
  return {
    url: '/stock/stock/query/page/total',
    data,
  };
};

/**实际库存变动-list */
export const inventoryBusinessChangeList = (
  data?: InventoryBusinessStockParams,
): YTRequest<InventoryBusinessChangeVO> => {
  return {
    url: '/stock/inventory/business/change/list',
    data,
  };
};

/**实际库存变动-此前库存数据 */
export const inventoryBusinessChangeBeforeStock = (
  data?: InventoryBusinessStockParams,
): YTRequest<InventoryChangeBeforeDataDTO> => {
  return {
    url: '/stock/inventory/business/change/before/stock',
    data,
  };
};

/**实际库存变动-查询合计 */
export const inventoryBusinessChangeListTotal = (
  data?: InventoryBusinessStockParams,
): YTRequest<InventoryChangeTotalDataDTO> => {
  return {
    url: '/stock/inventory/business/change/list/total',
    data,
  };
};

/**可销售库存-可销售库存占用明细 */
export const saleDetailList = (
  data?: SaleDetailListParams,
): YTRequest<StockSaleDetailVO> => {
  return {
    url: '/stock/sale/detail/list',
    data,
  };
};

/**可销售库存-合计数据 */
export const saleDetailTotalData = (
  data?: SaleDetailListParams,
): YTRequest<number> => {
  return {
    url: '/stock/sale/detail/total/data',
    data,
  };
};

/**可发货库存-占用明细 */
export const deliverDetailList = (
  data?: DeliverDetailListParams,
): YTRequest<StockDeliverDetailVO> => {
  return {
    url: '/stock/deliver/detail/list',
    data,
  };
};

/**可发货库存-合计数据 */
export const deliverDetailTotalData = (
  data?: SaleDetailListParams,
): YTRequest<number> => {
  return {
    url: '/stock/deliver/detail/total/data',
    data,
  };
};

/**实际库存单据类型下拉 */
export const inventoryBusinessChangeBillTypeList = (): YTRequest<
  SelectTypeDTO[]
> => {
  return {
    url: '/stock/inventory/business/change/bill/type/list',
    method: 'GET',
  };
};

/**实际库存业务类型下拉 */
export const inventoryBusinessChangeBusinessTypeList =
  (): YTRequest<SelectTypeDTO> => {
    return {
      url: '/stock/inventory/business/change/business/type/list',
      method: 'GET',
    };
  };

/**分仓库存查询界面设置库存模式  */
export const inventoryConfigWarehouseModeSet = (data: {
  defaultWarehouseMode: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/stock/config/warehouse/mode/set',
    data,
  };
};

/**分仓库存查询界面查询库存模式 */
export const inventoryConfigWarehouseModeQuery = (): YTRequest<boolean> => {
  return {
    url: '/stock/config/warehouse/mode/query',
  };
};
