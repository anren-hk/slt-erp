import type { CommonSelectEnum } from '@slt/utils';

/**
 * 新增、编辑、详情其它出库单的基本信息表单类型
 */
export type BasicFormValues = {
  /**单据编号 */
  billNo?: string;
  /**单据日期 */
  billDateTime?: string;
  /**入库仓库 */
  inWarehouseId?: CommonSelectEnum<string>;
  /**出库仓库 */
  outWarehouseId?: CommonSelectEnum<string>;
  /**客户 */
  consumerId?: CommonSelectEnum<string>;
  /**业务员 */
  salesManId?: CommonSelectEnum<string>;
  /**部门 */
  departmentId?: string[];
  /**物流公司 */
  logisticsId?: CommonSelectEnum<string>;
  /**物流单号 */
  logisticsNo?: string;
  /**单据备注 */
  remark?: string;
};

/**
 * 其他出库单的单据明细
 */
export type TransferBillDetailListVO = {
  /**序号 */
  rowIndex: number;
  /**uid */
  uid: string;
  /**商品id */
  goodsId: string;
  /**规格id */
  skuId: string;
  /**商品名称 */
  goodsName?: string;
  /**商品编码*/
  goodsCode?: string;
  /**规格名称 */
  skuName?: string;
  /**规格编码 */
  skuCode?: string;
  /**数量 */
  num?: number | string;
  /**成本单价 */
  costAmount?: number | null | string;
  /**成本金额*/
  totalCostAmount?: number | null | string;
  /**单据明细 */
  remark?: string;
  /**价格类型-手动设置、自动设置 */
  costAmountSetType?: number;
  id?: string;
  goodsNo?: string;
  goodsSkuName?: string;
  goodsSkuNo?: string;
  goodsSpuId: string;
  goodsSkuId?: string;
  price?: number; // 定价
  isbn?: string; // isbn
  publisherName?: string; // 出版社
  brandName?: string; // 品牌
  pricingPrice?: number;
};

/**
 * 其它出库单的收件信息
 */

export type ReceiveInfoValues = {
  /**收货人姓名 */
  receiverUserName?: string;
  /**手机号 */
  receiverUserTel?: string;
  /**省市区 */
  receiverAddressId?: CommonSelectEnum<string>[];
  /**详细地址 */
  receiverUserAddress?: string;
};
