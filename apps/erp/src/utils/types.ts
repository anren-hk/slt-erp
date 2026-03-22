import type { StrOption } from '@slt/base-ui';

export type CommonBill = {
  [x: string]: string;
};

// type CommonOption = {
//   key?: string;
//   label?: string;
//   value?: string | number;
// };

export type FormatLabelInValueEchoParams = {
  /**供应商id */
  supplierId?: string;
  /**供应商名称 */
  supplierName?: string;
  /**客户id */
  consumerId?: string;
  /**客户名称 */
  consumerName?: string;
  /**仓库id */
  warehouseId?: string;
  /**仓库名称 */
  warehouseName?: string;
  /**业务员id */
  salesManId?: string;
  /**业务员名称 */
  salesManName?: string;
  /**物流公司id */
  logisticsCompanyId?: string;
  /**物流公司名称 */
  logisticsCompanyName?: string;
  /**店铺id */
  shopId?: string;
  /**店铺名称 */
  shopName?: string;
  /**盘点人id */
  takeUserId?: string;
  /**盘点人名称 */
  takeUserName?: string;
  /**调入仓库id */
  inWarehouseId?: string;
  /**调入仓库名称 */
  inWarehouseName?: string;
  /**调出仓库id */
  outWarehouseId?: string;
  /**调出仓库名称 */
  outWarehouseName?: string;
  /**客户id */
  customerId?: string;
  /**客户名字 */
  customerName?: string;
  [key: string]: any;
};

export type FormatLabelInValueSaveParams = {
  /**供应商 */
  supplierId?: StrOption;
  /**客户id */
  consumerId?: StrOption;
  customerId?: StrOption;
  /**仓库 */
  warehouseId?: StrOption;
  /**业务员 */
  salesManId?: StrOption;
  /**物流公司 */
  logisticsCompanyId?: StrOption;
  /**店铺*/
  shopId?: StrOption;
  /**盘点人 */
  takeUserId?: StrOption;
  /**调入仓库 */
  inWarehouseId?: StrOption;
  /**调出仓库 */
  outWarehouseId?: StrOption;
  [key: string]: any;
};
