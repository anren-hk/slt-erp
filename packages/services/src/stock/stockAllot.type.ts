/**
 * 调拨单据信息
 */
export type TransferBillInfo = {
  /** 单据类型 (调拨出库单 = 14, 调拨入库单 = 15) */
  businessType?: 14 | 15;

  /** 单据编号 (通过单据生成的统一接口获取) */
  billNo?: string;

  /** 单据状态 (1 = 草稿, 2 = 已确认) */
  billStatus?: number;

  /** 单据日期 */
  billDateTime?: string;

  /** 调出仓库 */
  outWarehouseId?: string;

  /** 调入仓库 */
  inWarehouseId?: string;

  /** 调拨类型 (1 = 同价调拨) */
  transferType?: 1;

  /** 业务员 */
  salesManId?: string;
  transferOutBillNo?: string;

  /** 部门 */
  departmentId?: string;
  wholeDepartmentId?: string[];

  /** 单据备注 */
  remark?: string;

  /** 调拨出库单id (该参数在创建调拨入库单时使用) */
  transferOutBillId?: string;
};

/**
 * 商品明细
 */
export type TransferBillDetail = {
  /** 行号 */
  resourceRowId: number;

  /** 商品id */
  goodsId: string;

  /** 规格id */
  skuId: string;

  /** 数量 */
  num?: number;

  /** 成本单价 (通过成本价接口获取) */
  costAmount?: number;

  /** 成本金额 (数量 * 成本单价) */
  totalCostAmount?: number;

  /** 明细备注 */
  remark?: string;

  /** 手动输入的成本价 */
  handWriteCostPrice?: number;

  /** 调拨出库单明细的id */
  transferOutBillDetailId?: string;
};

/**
 * 收货人信息
 */
export type ReceiverInfo = {
  /** 省 (收) */
  receiverProvince?: string;

  /** 市 (收) */
  receiverCity?: string;

  /** 区 (收) */
  receiverArea?: string;

  /** 街道 (收) */
  receiverTown?: string;

  /** 末级地址Id (收) */
  receiverLastAddressId?: string;

  /** 姓名 (收) */
  receiverUserName?: string;

  /** 手机号 (收) */
  receiverUserTel?: string;

  /** 详细地址 (收) */
  receiverUserAddress?: string;
};

/**
 * 寄件人信息
 */
export type SenderInfo = {
  /** 省 (寄) */
  sendProvince?: string;

  /** 市 (寄) */
  sendCity?: string;

  /** 区 (寄) */
  sendArea?: string;

  /** 街道 (寄) */
  sendTown?: string;

  /** 末级地址Id (寄) */
  sendLastAddressId?: string;

  /** 姓名 (寄) */
  sendUserName?: string;

  /** 手机号 (寄) */
  sendUserTel?: string;

  /** 详细地址 (寄) */
  sendUserAddress?: string;
};

/**
 * 物流信息
 */
export type AllotLogisticsInfo = {
  /** 交货方式 (1 = 物流发货, 2 = 自提, 3 = 上门取件) */
  shippingMethod?: 1 | 2 | 3;

  /** 物流公司id */
  logisticsCompanyId?: string;

  /** 物流单号 */
  logisticsNo?: string;
};

/**
 * 查询调拨单据的参数信息
 */
export type TransferBillQueryParams = {
  /** 单据类型 (调拨入库单传递 DR28000, 调拨出库单传 DC7000) */
  billType?: 'DR28000' | 'DC7000';

  /** 单据编号 */
  billNo?: string;

  /** 开始时间 */
  billDateTimeStart?: string;

  /** 结束时间 */
  billDateTimeEnd?: string;

  /** 单据状态 (集合传递) */
  billStatusList?: number[];

  /** 调入仓库 (集合传递) */
  inWarehouseIdList?: string[];

  /** 调出仓库 (集合传递) */
  outWarehouseIdList?: string[];

  /** 业务员 */
  salesManId?: string;

  /** 入库状态 (集合传递) */
  inStatusList?: number[];

  transferInPop?: boolean;

  /** 单据备注 */
  remark?: string;
};

export type TransferBillList = {
  /** 单据ID */
  id: string;

  /** 租户ID */
  tenantId?: string;

  /** 单据编号 */
  billNo?: string;

  /** 单据类型 (例如: DC7000) */
  billType?: string;

  /** 单据类型文本 (例如: 调拨出库单) */
  billTypeText?: string;

  /** 业务类型 */
  businessType?: string;

  /** 业务类型文本 (例如: 出库业务) */
  businessTypeText?: string;

  /** 单据时间 */
  billDateTime?: string;

  /** 单据状态 (例如: 1) */
  billStatus?: number;

  /** 单据状态文本 (例如: 草稿) */
  billStatusText?: string;

  /** 调入仓库ID */
  inWarehouseId?: string;

  /** 调出仓库ID */
  outWarehouseId?: string;

  /** 单据备注 */
  remark?: string;

  /** 配送方式 */
  shippingMethod?: number;

  /** 物流公司ID */
  logisticsCompanyId?: string;

  /** 物流单号 */
  logisticsNo?: string;

  /**关联单号 */
  transferOutBillNo?: string;
  /**外部单号(入) */
  inExtOriginalId?: string;

  /**外部单号(出) */
  outExtOriginalId: string;

  /** 收货省 */
  receiverProvince?: string;

  /** 收货市 */
  receiverCity?: string;

  /** 收货区 */
  receiverArea?: string;

  /** 收货镇街 */
  receiverTown?: string;

  /** 收货地址ID */
  receiverLastAddressId?: string;

  /** 收货人姓名 */
  receiverUserName?: string;

  /** 收货人电话 */
  receiverUserTel?: string;

  /** 收货人地址 */
  receiverUserAddress?: string;

  /** 发货省 */
  sendProvince?: string;

  /** 发货市 */
  sendCity?: string;

  /** 发货区 */
  sendArea?: string;

  /** 发货镇街 */
  sendTown?: string;

  /** 发货地址ID */
  sendLastAddressId?: string;

  /** 发货人姓名 */
  sendUserName?: string;

  /** 发货人电话 */
  sendUserTel?: string;

  /** 发货人地址 */
  sendUserAddress?: string;

  /** 入库状态文本 (例如: 待入库) */
  inStatusText?: string;

  inStatus?: number;
  /** 创建用户ID */
  createUserId?: string;

  /** 创建用户姓名 */
  createUserName?: string;

  /** 修改用户ID */
  modifiedUserId?: string;

  /** 修改用户姓名 */
  modifiedUserName?: string;

  /** 是否删除 */
  delete?: boolean;

  /** 创建时间 */
  gmtCreate?: string;

  /** 修改时间 */
  gmtModified?: string;
};

/**
 * 商品明细
 */
export type GoodsDetail = {
  /** 商品编码 */
  goodsCode?: string;

  /** 商品名称 */
  goodsName?: string;

  /** 规格编码 */
  skuCode?: string;

  /** 规格名称 */
  skuName?: string;

  /** 已入库数量 */
  inNum?: string;

  /** 商品ID */
  goodsId?: string;

  /** SKU ID */
  skuId?: string;

  /** 记录ID */
  id?: string;

  /** 单据ID */
  billId?: string;
  /** 单据编号 */
  billNo?: string;

  /** 出库数量 */
  num?: string;

  /** 单价 */
  costAmount?: string;

  /** 总价 */
  totalCostAmount?: string;

  /** 备注 */
  remark?: string;
  /** 调入仓库id */
  inWarehouseId?: string;
  /** 调入仓库名称 */
  inWarehouseName?: string;
  /** 调出仓库id */
  outWarehouseId?: string;
  /** 调出仓库名称 */
  outWarehouseName?: string;
  /** 物流公司名称 */
  logisticsCompanyName?: string;
  /** 物流公司id*/
  logisticsCompanyId?: string;
  /** 物流单号 */
  logisticsNo?: string;
};

export type AddOrUpdateAllotParam = TransferBillInfo & {
  transferBillDetailList: TransferBillDetail;
} & ReceiverInfo &
  SenderInfo &
  AllotLogisticsInfo;
