import type {
  BillBusinessType,
  BillCreateTypeEnum,
  BillTypeEnum,
  CommonBillStatusType,
} from '@slt/utils';
import type { BasicGoodsPageSkuDTO } from '../basic/goods/goods.type';

/** 报损单、报溢单 详情与新增编辑 相同字段 */
export type StockLossSpillBillCommonFields = {
  /** 单据编号 */
  billNo?: string;
  /** 单据类型 */
  billType?: BillTypeEnum;
  /** 业务类型 */
  businessType?: BillBusinessType;
  /** 单据状态 1=草稿, 2=确认 */
  billStatus?: CommonBillStatusType;
  /** 单据时间 */
  billDateTime?: string;
  /** 仓库id */
  warehouseId?: string;
  /** 部门id */
  departmentId?: string;
  /** 业务员id */
  salesManId?: string;
  /** 盘点生成的关联单号id */
  resourceId?: string;
  /** 外部单号 */
  outExtOriginalId?: string;
  inExtOriginalId?: string;
  /** 创建来源 */
  createType?: BillCreateTypeEnum;
  /** 备注 */
  remark?: string;
};

/** 新增或更新报损、报溢单(请求参数) */
export type LossSpillBillCreateUpdateParams = StockLossSpillBillCommonFields & {
  id?: string;
  /** 商品明细 */
  lossSpillBillDetailList?: LossSpillBillDetailList[];
};

/** 报损单、报溢单 单据详情 */
export type StockLossSpillBillDetailDTO = StockLossSpillBillCommonFields & {
  id: string;
  /** 单据创建方式 1:手动创建 2 盘点生成 */
  billCreateType?: number;
  /** 单据创建方式 */
  billCreateTypeText?: string;
  /** 单据状态(文本) */
  billStatusText?: string;
  /** 单据类型(文本) */
  billTypeText?: string;
  /** 业务类型(文本) */
  businessTypeText?: string;
  /** 部门名称 */
  departmentName?: string;
  /** 部门id集合 */
  wholeDepartmentId?: string[];
  /** 业务员名称 */
  salesManName?: string;
  /** 仓库名称 */
  warehouseName?: string;
  /** 创建人id */
  createUserId?: number;
  /** 创建人名称 */
  createUserName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /**  修改时间 */
  gmtModified?: string;
  /** 修改人id */
  modifiedUserId?: string;
  /** 修改人名称 */
  modifiedUserName?: string;
  /** 关联单号 */
  resourceBillNo?: string;
  /** 商品明细 */
  lossSpillBillDetailVOList?: LossSpillBillDetailList[];
};

/** 报损单、报溢单 商品明细列表 */
export type LossSpillBillDetailList = BasicGoodsPageSkuDTO & {
  id?: string;
  /** 数量 */
  num?: number;
  /** 商品行号 */
  rowId?: string | number;
  /** 单据id */
  billId?: string;
  /** 业务类型 */
  businessType?: string;
  /** 商品id */
  goodsSpuId?: string;
  /** skuId */
  goodsSkuId?: string;
  /** 仓库id */
  warehouseId?: string;
  /** 数量 */
  stock?: number;
  /** 成本单价 */
  costAmount?: number | null;
  /** 成本金额 */
  totalCostAmount?: string;
  /** 成本总金额 */
  totalAmount?: number | null | string;
  /** 备注 */
  remark?: string;
  /** 关联单据编号 */
  resourceBillNo?: string;
  /** 商品id */
  goodsId?: string;
  /** 商品名称 */
  goodsName?: string;
  /** 商品编码 */
  goodsNo?: string;
  /** 商品规格名称 */
  goodsSkuName?: string;
  /** 商品规格编码 */
  goodsSkuNo?: string;
  /** 数量 */
  goodsNum?: number;
  /** 定价(接口返回) */
  pricingPrice?: number;
  /** 定价(添加商品) */
  price?: number;
  /** 调整后单价 */
  adjustCostAmount?: string;
  /**单据状态 */
  billStatus: CommonBillStatusType;
};

/** 删除报损/报溢单据(请求参数) */
export type LossSpillBillDeleteParams = {
  id?: string;
  source?: number;
};

/** 批量删除报损/报溢单据 参数 */
export type LossSpillBillBatchDeleteParams = {
  ids: string;
  source?: number;
};

/** 报损/报溢单列表 查询参数 */
export type LossSpillBillListParams = {
  /** 业务类型 */
  billType?: string;
  /** 业务类型 */
  businessType?: number;
  /** 单据编号 */
  billNo?: string;
  /** 单据开始时间 */
  billDateTimeStart?: string;
  /** 单据结束时间 */
  billDateTimeEnd?: string;
  warehouseId?: number;
  /** 单据状态，1:草稿，2:确认 */
  billStatus?: number;
  /** 单据状态(多选) */
  billStatusList?: number[];
  /** 业务员id */
  salesManId?: number;
  /** 商品规格id */
  skuId?: string;
  /** 商品规格id(多选) */
  skuIdList?: string[];
  /** 关联单据id */
  resourceId?: string;
  /** 备注 */
  remark?: string;
  /** 关联单据编号 */
  resourceBillNo?: string;
  /** 仓库id(多选) */
  warehouseIdList?: number[];
};

/**仓库下拉请求参数 */
export type BasicWarehouseSelectInputNoQimenParams = {
  searchKey?: string;
  tenantId?: number;
  typeList?: number[];
  enable?: boolean;
  delete?: number;
};
