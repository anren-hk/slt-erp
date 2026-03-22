import type { UploadFile } from '@slt/upload-core';
import type { CommonDateType } from '../common.types';
import type { CommonRecord } from '@slt/base-utils';
import type { CommonSelectEnumString } from '@slt/utils';
/** -------------------------------------印刷申请单------------------------------------- */
/** 印刷申请单，确认收货请求参数 */
export type PrintingBillReceiveRecordCreateRequest = {
  /**
   * 单据id
   */
  billId?: string;
  /**
   * 本次收货数量
   */
  qty: number;
  receiveDetailList: PrintingBillReceiveDetailRequest[];
  /**
   * 收货日期
   */
  receiveTime: string;
  /**
   * 收货备注
   */
  remark?: string;
  /**
   * 收货仓库
   */
  warehouseId: number;
};
export interface PrintingBillReceiveDetailRequest {
  /**
   * 发货记录id
   */
  deliveryRecordId: string;
  /**
   * 本次收货数量
   */
  qty: number;
}

/** -------------------------------------印刷通知单------------------------------------- */
/** 印刷通知单，订单批量操作请求参数 */
export type PrintingBillBatchOrderRequest = {
  ids: string[];
  /** 接单备注 */
  orderAcceptRemark?: string;
};

/** 印刷通知单，报价请求参数 */
export type PrintingBillOfferCreateRequest = {
  /** 单据id */
  billId: string;
  /** 订单报价 */
  orderOfferPrice: number;
  /** 实际销售金额 */
  actualSalePrice: number;
  /** 预计交货日期 */
  predictDeliveryTime: CommonDateType;
  /** 报价说明 */
  explain?: string;
  /** 报价附件 */
  attachmentList?: AttachmentBO[];
};

/** 印刷通知单，样书发货请求参数 */
export type PrintingBillDeliveryRecordCreateRequest = {
  /**
   * 区id
   */
  areaId?: number;
  /**
   * 发货附件
   */
  attachmentList?: AttachmentBO[];
  /**
   * 单据id
   */
  billId: string;
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 发货日期
   */
  deliveryTime: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 物流公司
   */
  logisticsName: string;
  /**
   * 物流单号
   */
  logisticsNo: string;
  /**
   * 预计到货时间
   */
  predictDeliveryTime?: string;
  /**
   * 发货地址id
   */
  printingAddressDetailId?: string;
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 本次发货数量
   */
  qty: number;
  /**
   * 已收货数量
   */
  receivedQty?: number;
  /**
   * 收货人手机号
   */
  receiveMobile?: string;
  /**
   * 收货人
   */
  receiveName?: string;
  /**
   * 发货备注
   */
  remark?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 街道id
   */
  townId?: number;
  /**
   * 发货类型 1-样品发货 2-商品发货
   */
  type: number;
  /**
   * 待收货数量
   */
  waitReceiveQty?: number;
};

/** -------------------------------------公共------------------------------------- */
/** 印刷申请单/通知单列表，请求参数 */
export type PrintingBillPageQueryParams = {
  /**
   * 单据时间-截止
   */
  billDateTimeEnd?: CommonDateType;
  /**
   * 单据时间-起始
   */
  billDateTimeStart?: CommonDateType;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据状态
   */
  billStatusList?: number[];
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 业务类型
   */
  businessType?: string;
  /**
   * 发货状态 1-未发货 2-部分发货 3-全部发货
   */
  deliveryStatusList?: number[];
  /**
   * 委托出版社
   */
  entrustPublishHouseId?: number;
  /**
   * 是否提供样书
   */
  offerSample?: boolean;
  /**
   * 印刷厂
   */
  printingHouseId?: number;
  /**
   * 报价状态
   */
  offerStatusList?: number[];
  /**
   * 收货状态 7-未收货 3-部分收货 4-全部收货
   */
  receiveStatusList?: number[];
  /**
   * 租户id
   */
  tenantId?: number;
  /** 包含商品规格id */
  includeGoodsSkuIdList?: string[];
  /** 单据备注 */
  billRemark?: string;
  /** 来源单号（通知单才有该参数） */
  referBillNo?: string;
};
/** 印刷申请单/通知单列表，响应结果 */
export interface PrintingBillVO {
  /**
   * 区id
   */
  areaId?: number;
  /**
   * 单据附件
   */
  billAttachment?: string;
  /**
   * 单据日期
   */
  billDateTime?: string;
  /**
   * 单据编号
   */
  billNo?: string;
  /**
   * 单据备注
   */
  billRemark?: string;
  /**
   * 单据状态
   */
  billStatus?: number;
  billStatusText?: string;
  /** 样书发货标记，true为已发货 */
  sampleDelivery?: boolean;
  /**
   * 单据类型
   */
  billType?: string;
  billTypeText?: string;
  /**
   * 业务类型
   */
  businessType?: number;
  businessTypeText?: string;
  /**
   * 地址级联信息
   */
  cascadeNodeList?: CommonSelectEnumString[];
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 关闭原因
   */
  closeReason?: string;
  /**
   * 创建人id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 已发货数量
   */
  deliveryQty?: number;
  /**
   * 发货状态
   */
  deliveryStatus?: number;
  deliveryStatusText?: string;
  /**
   * 部门
   */
  departmentId?: number;
  departmentName?: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 委托出版社
   */
  entrustPublishHouseId?: number;
  entrustPublishHouseName?: string;
  /**
   * 期望交货时间
   */
  expectDeliveryTime?: string;
  /**
   * 成品尺寸
   */
  finishedSize?: string;
  /**
   * 勒口尺寸
   */
  flapSize?: string;
  /**
   * 开本
   */
  format?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  goodsDetail?: PrintingBillGoodsDetailVO;
  /**
   * ID
   */
  id: string;
  /**
   * 是否删除 0-否 1-是
   */
  isDelete?: number;
  /**
   * 是否提供样书
   */
  offerSample?: boolean;
  /**
   * 手机号
   */
  mobile?: string;
  /**
   * 更新人id
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 接单备注
   */
  orderAcceptRemark?: string;
  /**
   * 电话
   */
  phone?: string;
  /**
   * 单据附件
   */
  printingBillAttachmentList?: AttachmentBO[];
  /**
   * 报价信息
   */
  printingBillOffer?: PrintingBillOfferVO;
  /**
   * 印刷厂
   */
  customerId?: number;
  customerName?: string;
  /**
   * 印装工艺
   */
  printingPackageCraft?: string;
  /**
   * 印装工艺
   */
  printingPackageCraftList?: PrintingPackageCraftBO[];
  /**
   * 印装信息
   */
  printingPackageInfo?: string;
  /**
   * 印装信息
   */
  printingPackageInfoList?: PrintingPackageInfoBO[];
  /**
   * 收货地址
   */
  printingReceiveAddressList?: PrintingBillAddressDetailVO[];
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 印刷数量
   */
  qty?: number;
  /**
   * 报价状态
   */
  offerStatus?: number;
  quotationStatusText?: string;
  /**
   * 收货地址
   */
  receiveAddress?: string;
  /**
   * 已收货数量
   */
  receivedQty?: number;
  /**
   * 收货状态
   */
  receivedStatus?: number;
  /**
   * 样书收货人
   */
  receiverName?: string;
  receiveStatusText?: string;
  /**
   * 关联单据id
   */
  referBillId?: number;
  /**
   * 关联单据编号
   */
  referBillNo?: string;
  /**
   * 业务员
   */
  salesManId?: number;
  salesManName?: string;
  /**
   * 样书数量
   */
  sampleQty?: number;
  /**
   * 印张
   */
  sheet?: number;
  /**
   * 单箱包装数量
   */
  singleBoxQty?: number;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 街道id
   */
  townId?: number;
  traceId?: string;
  /**
   * 待发货数量
   */
  waitDeliveryQty?: number;
  /**
   * 待收货数量
   */
  waitReceiveQty?: number;
}
/** 印刷申请单/通知单列表，数据合计 */
export interface PrintingBillVODataSummary {
  /**
   * 实际采购成本
   */
  totalActualCostAmount?: number;
  /**
   * 已发货数量
   */
  totalDeliveryQty?: number;
  /**
   * 报价金额
   */
  totalOfferAmount?: number;
  /**
   * 印刷数量
   */
  totalQty?: number;
  /**
   * 已收货数量
   */
  totalReceivedQty?: number;
  /**
   * 待(未)收货数量
   */
  totalReceiveQty?: number;
  /**
   * 待(未)发货数量
   */
  totalWaitDeliveryQty?: number;
}
/**
 * 印刷申请单/通知单列表，响应结果——收货地址
 */
export interface PrintingBillAddressDetailVO {
  /**
   * 区id
   */
  areaId?: number;
  /**
   * 单据id
   */
  billId?: number;
  /**
   * 地址级联信息
   */
  cascadeNodeList?: CommonSelectEnumString[];
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 联系人
   */
  contact?: string;
  /**
   * 创建人id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 是否删除 0-否 1-是
   */
  delete?: boolean;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * ID
   */
  id: string;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 更新人id
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 收货数量
   */
  qty?: number;
  /**
   * 已发货数量
   */
  receivedQty?: number;
  /**
   * 收货方式 1-自有仓 2-客户仓
   */
  receiveMethod?: number;
  /**
   * 关联客户id
   */
  referCustomerId?: number;
  referCustomerName?: string;
  /**
   * 关联明细地址id
   */
  referDetailId?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 街道id
   */
  townId?: number;
  /**
   * 待发货数量
   */
  waitReceivedQty?: number;
  /**
   * 收货仓库
   */
  warehouseId?: number;
  warehouseName?: string;
}
/**
 * 印刷申请单/通知单列表，响应结果——单据附件
 */
export interface AttachmentBO {
  /** 文件类型 */
  fileType?: number;
  /**
   * 文件名称
   */
  fileName?: string;
  /**
   * 文件url
   */
  fileUrl?: string;
}
/**
 * 印刷申请单/通知单列表，响应结果——印装工艺
 */
export interface PrintingPackageCraftBO {
  /**
   * 印装要求
   */
  craftRequire: string;
  /**
   * 数量
   */
  qyt: number;
  /**
   * 工艺备注
   */
  remark?: string;
  /**
   * 单位
   */
  unit: string;
}
/**
 * 印刷申请单/通知单列表，响应结果——印装信息
 */
export interface PrintingPackageInfoBO {
  /**
   * 正反用色
   */
  bothSidesColor?: string;
  /**
   * 开数
   */
  openNum?: string;
  /**
   * 印装次序
   */
  order?: number;
  /**
   * 码数
   */
  pageNum?: string;
  /**
   * 用纸类型
   */
  paperType?: string;
  /**
   * 印法
   */
  printingMethod?: string;
  /**
   * 备注
   */
  remark?: string;
}

/** ------------------------------------------tabs数据------------------------------------------ */
/** tabs数据获取，响应结果 */
export type BillPrintingBillDetailResponse = {
  id?: string;
  traceId?: string;
  /**
   * 发货记录信息
   */
  deliveryRecordList?: PrintingBillDeliveryRecordVO[];
  /**
   * 商品明细
   */
  goodsDetail?: PrintingBillGoodsDetailVO;
  /**
   * 报价信息
   */
  offerList?: PrintingBillOfferVO[];
  /**
   * 收货记录信息
   */
  receiveRecordList?: PrintingBillReceiveRecordVO[];
  /**
   * 样品发货记录信息
   */
  sampleDeliveryRecordList?: PrintingBillDeliveryRecordVO[];
};

/**
 * 发货记录信息
 */
export interface PrintingBillDeliveryRecordVO {
  /**
   * 区id
   */
  areaId?: number;
  /**
   * 发货附件
   */
  attachmentList?: PrintingBillAttachmentRequest[];
  /**
   * 单据id
   */
  billId?: number;
  /**
   * 地址级联信息
   */
  cascadeNodeList?: CommonSelectEnumString[];
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 创建人id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 是否删除 0-否 1-是
   */
  delete?: boolean;
  /**
   * 发货日期
   */
  deliveryTime?: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * ID
   */
  id: string;
  /**
   * 物流公司名称
   */
  logisticsName?: string;
  /**
   * 物流单号
   */
  logisticsNo?: string;
  /**
   * 更新人id
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 预计到货时间
   */
  predictDeliveryTime?: string;
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 本次发货数量
   */
  qty?: number;
  /**
   * 已收货数量
   */
  receivedQty?: number;
  /**
   * 收货方式 1-自有仓 2-客户仓
   */
  receiveMethod?: number;
  /**
   * 收货人手机号
   */
  receiveMobile?: string;
  /**
   * 收货人
   */
  receiveName?: string;
  /**
   * 发货备注
   */
  remark?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  /**
   * 街道id
   */
  townId?: number;
  /**
   * 发货类型 1-样品发货 2-商品发货
   */
  type?: number;
  /**
   * 待收货数量
   */
  waitReceiveQty?: number;
  /**
   * 收货仓库
   */
  warehouseId?: number;
  warehouseName?: string;
  /**
   * 关联明细地址id
   */
  referDetailId: number;
  /** 销售出库单id */
  salesOutboundId?: string;
  /** 销售出库单单号 */
  salesOutboundNo?: string;
}

/**
 * 商品明细
 */
export interface PrintingBillGoodsDetailVO {
  /**
   * 单据id
   */
  billId?: number;
  /**
   * 书名
   */
  bookName?: string;
  /**
   * 创建人id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 是否删除 0-否 1-是
   */
  delete?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  goodsName?: string;
  /**
   * 商品规格id
   */
  goodsSkuId?: number;
  goodsSkuName?: string;
  /**
   * 商品id
   */
  goodsSpuId?: number;
  /**
   * ID
   */
  id?: number;
  /**
   * ISBN
   */
  isbn?: string;
  /**
   * 更新人id
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 定价
   */
  pricing?: number;
  /**
   * 出版社
   */
  publisherId?: number;
  publisherName?: string;
  /**
   * 租户id
   */
  tenantId?: number;
}

/**
 * 报价信息
 */
export interface PrintingBillOfferVO {
  /**
   * 实际销售金额
   */
  actualSalePrice?: number;
  attachment?: string;
  /**
   * 报价附件
   */
  attachmentList?: AttachmentBO[];
  /**
   * 单据id
   */
  billId?: number;
  /**
   * 报价说明
   */
  explain?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * ID
   */
  id?: number;
  /**
   * 订单报价
   */
  orderOfferPrice?: number;
  /**
   * 预计交货时间
   */
  predictDeliveryTime?: string;
  /**
   * 拒绝报价原因
   */
  rejectReason?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  traceId?: string;
}

/**
 * 收货记录信息
 */
export interface PrintingBillReceiveRecordVO {
  /**
   * 创建人id
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 是否删除 0-否 1-是
   */
  delete?: boolean;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 修改时间
   */
  gmtModified?: string;
  /**
   * ID
   */
  id?: number;
  /**
   * 更新人id
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 采购入库单id
   */
  purchaseInboundId?: string;
  /**
   * 采购入库单单号
   */
  purchaseUnboundNo?: string;
  /**
   * 本次收货数量
   */
  qty?: number;
  /**
   * 收货日期
   */
  receiveTime?: string;
  /**
   * 收货备注
   */
  remark?: string;
  /**
   * 租户id
   */
  tenantId?: number;
  traceId?: string;
  /**
   * 收货仓库
   */
  warehouseId?: number;
  warehouseName?: string;
}

/** ----------------------------------------新增印刷申请单---------------------------------------- */
/** 新增印刷申请单，请求参数 */
export interface PrintingBillCreateRequest extends CommonRecord {
  /**
   * 区id
   */
  areaId: number;
  /**
   * 单据日期
   */
  billDateTime: CommonDateType;
  /**
   * 单据编号
   */
  billNo: string;
  /**
   * 单据备注
   */
  billRemark?: string;
  /**
   * 单据状态
   */
  billStatus: number;
  /**
   * 单据类型
   */
  billType?: string;
  /**
   * 业务类型
   */
  businessType: string;
  /**
   * 市id
   */
  cityId: number;
  /**
   * 印刷厂
   */
  customerId: number;
  /**
   * 部门
   */
  departmentId?: number;
  /**
   * 详细地址
   */
  detailAddress: string;
  /**
   * 委托出版社
   */
  entrustPublishHouseId: number;
  /**
   * 期望交货时间
   */
  expectDeliveryTime?: CommonDateType;
  /**
   * 成品尺寸
   */
  finishedSize: string;
  /**
   * 勒口尺寸
   */
  flapSize: string;
  /**
   * 开本
   */
  format: string;
  /**
   * 商品明细
   */
  goodsDetail: PrintingBillGoodsDetailRequest;
  id?: string;
  /**
   * 手机号
   */
  mobile?: string;
  /**
   * 是否提供样书
   */
  offerSample?: boolean;
  /**
   * 电话
   */
  phone?: string;
  /**
   * 单据附件
   */
  printingBillAttachmentList?: PrintingBillAttachmentRequest[];
  /**
   * 印装工艺
   */
  printingPackageCraftList?: PrintingPackageCraftRequest[];
  /**
   * 印装信息
   */
  printingPackageInfoList?: PrintingPackageInfoRequest[];
  /**
   * 收货地址
   */
  printingReceiveAddressDetailList?: PrintingBillReceiveAddressDetailRequest[];
  /**
   * 省id
   */
  provinceId: number;
  /**
   * 印刷数量
   */
  qty: number;
  /**
   * 样书收货人
   */
  receiverName: string;
  /**
   * 业务员
   */
  salesManId?: string;
  /**
   * 样书数量
   */
  sampleQty: number;
  /**
   * 印张
   */
  sheet: number;
  /**
   * 单箱包装数量
   */
  singleBoxQty?: number;
  tenantId?: number;
  /**
   * 街道id
   */
  townId?: number;
  sampleBookAddress?: { label: string; value: string }[];
}

/**
 * 新增印刷申请单，请求参数——商品明细
 */
export interface PrintingBillGoodsDetailRequest {
  /**
   * 作者
   */
  author: string;
  /**
   * 书名
   */
  bookName: string;
  /**
   * 商品规格id
   */
  goodsSkuId: number;
  /**
   * 商品id
   */
  goodsSpuId: number;
  /**
   * ID
   */
  id?: number;
  /**
   * ISBN
   */
  isbn: string;
  /**
   * 定价
   */
  pricing: number;
  /**
   * 出版时间
   */
  publicationTime: CommonDateType;
  /**
   * 出版社
   */
  publisherId: number;
  /**
   * 明细备注
   */
  remark?: string;
}

/**
 * 新增印刷申请单，请求参数——单据附件
 */
export interface PrintingBillAttachmentRequest {
  /**
   * 文件类型
   */
  fileType?: number;
  /**
   * 文件名称
   */
  fileName: string;
  /**
   * 文件url
   */
  fileUrl: string;
}

/**
 * 新增印刷申请单，请求参数——印刷工艺
 */
export interface PrintingPackageCraftRequest extends CommonRecord {
  /**
   * 印装要求
   */
  craftRequire?: string;
  /**
   * 数量
   */
  qyt?: number;
  /**
   * 工艺备注
   */
  remark?: string;
  /**
   * 单位
   */
  unit?: string;
}

/**
 * 新增印刷申请单，请求参数——印装信息
 */
export interface PrintingPackageInfoRequest extends CommonRecord {
  /**
   * 正反用色
   */
  bothSidesColor?: string;
  /**
   * 开数
   */
  openNum?: string;
  /**
   * 印装次序
   */
  order?: number;
  /**
   * 码数
   */
  pageNum?: string;
  /**
   * 用纸类型
   */
  paperType?: string;
  /**
   * 印法
   */
  printingMethod?: string;
  /**
   * 备注
   */
  remark?: string;
}

/**
 * 新增印刷申请单，请求参数——收货地址
 */
export interface PrintingBillReceiveAddressDetailRequest extends CommonRecord {
  /**
   * 区id
   */
  areaId?: number;
  /**
   * 市id
   */
  cityId?: number;
  /**
   * 联系人
   */
  contact?: string;
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 省id
   */
  provinceId?: number;
  /**
   * 收货数量
   */
  qty?: number;
  /**
   * 收货方式 1-自有仓 2-客户仓
   */
  receiveMethod?: number;
  /**
   * 关联客户id
   */
  referCustomerId?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 街道id
   */
  townId?: number;
  /**
   * 收货仓库
   */
  warehouseId?: {
    label: string;
    value: string;
  };
  address?: { label: string; value: string }[];
}
