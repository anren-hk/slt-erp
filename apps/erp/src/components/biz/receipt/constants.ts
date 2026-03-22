import { routerMap } from '@/router/routerMap';
import { BillTypeEnum } from '@slt/utils';

/**单据列表页面*/
export const ReceiptListPageUrl = {
  /***采购订单 */
  [BillTypeEnum.采购订单]: routerMap.purchaseOrder.route,
  /**采购入库单列表 */
  [BillTypeEnum.采购入库单]: routerMap.inWarehouseManagement.route,
  /**采购退货单列表 */
  [BillTypeEnum.采购退货单]: routerMap.procurementReturnMgmt.route,
  /**销售出库单列表 */
  [BillTypeEnum.销售出库单]: routerMap.outWarehouseManagement.route,
  /**收款单列表 */
  [BillTypeEnum.收款单]: routerMap.receivedBill.route,
  /** 付款单列表 */
  [BillTypeEnum.付款单]: routerMap.payBillList.route,
  /**退货单列表 */
  [BillTypeEnum.销售退货单]: routerMap.salesReturnedList.route,
  /**盘点单列表 */
  [BillTypeEnum.盘点单]: routerMap.inventoryCheck.route,
  /**报溢单列表 */
  [BillTypeEnum.报溢单]: routerMap.inventoryReportOverFlow.route,
  /**报损单列表 */
  [BillTypeEnum.报损单]: routerMap.inventoryReportLoss.route,
  /**调拨入库单 */
  [BillTypeEnum.调拨入库单]: routerMap.inventoryAllotIn.route,
};

/**单据编辑页面*/
export const ReceiptEditPageUrl: { [key: string]: string } = {
  /***采购订单 */
  [BillTypeEnum.采购订单]: routerMap.purchaseOrderEdit.route,
  /**编辑采购入库单 */
  [BillTypeEnum.采购入库单]: routerMap.inWarehouseEdit.route,
  /**编辑采购退货 */
  [BillTypeEnum.采购退货单]: routerMap.procurementReturnEdit.route,
  /**编辑销售出库单 */
  [BillTypeEnum.销售出库单]: routerMap.outWarehouseEdit.route,
  /**收款单列表 */
  [BillTypeEnum.收款单]: routerMap.receivedBillEdit.route,
  /** 付款单 */
  [BillTypeEnum.付款单]: routerMap.payBillEdit.route,
  /** 销售退货单编辑 */
  [BillTypeEnum.销售退货单]: routerMap.salesReturnedEdit.route,
  /** 费用单 */
  [BillTypeEnum.费用单]: routerMap.expenseSheetEdit.route,
  /**盘点单 */
  [BillTypeEnum.盘点单]: routerMap.inventoryCheckEdit.route,
  /** 其他收入单 */
  [BillTypeEnum.其他收入单]: routerMap.otherIncomeSheetEdit.route,
  /**调拨出库单 */
  [BillTypeEnum.调拨出库单]: routerMap.inventoryAllotOutEdit.route,
  /**调拨入库单 */
  [BillTypeEnum.调拨入库单]: routerMap.inventoryAllotInEdit.route,
  /**其他出库单 */
  [BillTypeEnum.其他出库单]: routerMap.otherOutWarehouseEdit.route,
  /**其他入库单 */
  [BillTypeEnum.其他入库单]: routerMap.otherInWarehouseEdit.route,
};
