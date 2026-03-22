import type {
  BusinessPurposeType,
  CooperativeStatusEnum,
  MerchantSourceTypeEnum,
  TenantQueryNamePrintingType,
} from '@slt/utils';

export interface SupplierMerchantListParams {
  /**
   * 业务用途
   */
  businessPurpose?: number;
  /**
   * 合作状态
   */
  cooperateStatus?: number;
  /**
   * 启用状态
   */
  enable?: boolean;
  /**
   * 极速代发
   */
  lastProxyDelivery?: boolean;
  /**
   * 页码
   */
  page: number;
  /**
   * 页大小
   */
  pageSize: number;
  /**
   * 快捷查询字段，名称/编码/关联线上账号/备注
   */
  quickQuery?: string;
  /**
   * 销售id
   */
  saleId?: string;
  /**
   * 来源
   */
  source?: number;
  /**
   * 标签idList
   */
  tagIdList?: string[];
  [property: string]: any;
}

export interface SupplierMerchantUpdateEnableParams {
  enable: boolean;
  idList?: string[];
  [property: string]: any;
}

export interface SupplierMerchantListDTO {
  id: string;
  supplierTenantId: string;
  supplierTenantName: string;
  cooperateStatus: CooperativeStatusEnum;
  lastProxyDelivery: boolean;
  cooperateStatusDesc: string;
  merchantBaseInfo: MerchantBaseInfo;
  cooperationDetailList: CooperationDetailList[];
  tagList?: TagList[];
  financeInfoVO?: {
    taxNumber?: string;
  };
}

interface TagList {
  id: string;
  tagName: string;
}

interface CooperationDetailList {
  id: string;
  businessPurpose: BusinessPurposeType;
  businessPurposeDesc: string;
}

export interface MerchantBaseInfo {
  id: string;
  merchantCustomName: string;
  merchantNo: string;
  merchantShortName: string;
  spellCode: string;
  saleId: string;
  saleName: string;
  source: number;
  sourceDesc: string;
  remark: string;
  enable: boolean;
  /** 是否开启协同 */
  billSynergy?: boolean;
  inviteUserId?: number;
  merchantSupplierTypeDesc?: string;
  merchantSupplierType?: TenantQueryNamePrintingType;
  /** 采购税率 */
  tax?: string | number;
  purchaseDiscount?: string;
}

export interface SupplierMerchantBatchTagParams {
  /**
   * 列表idList
   */
  idList: string[];
  /**
   * 标签idList
   */
  tagIdList: string[];
  [property: string]: any;
}

export interface SupplierMerchantBatchUpdateSaleParams {
  /**
   * 列表idList
   */
  idList: string[];
  /**
   * 销售id
   */
  saleId: string;
  /**
   * 销售名称
   */
  saleName: string;
  [property: string]: any;
}

export interface SupplierMerchantReviewParams {
  /**
   * 审核状态，true-通过 false-拒绝
   */
  enable: boolean;
  id: string;
  /**
   * 拒绝原因
   */
  rejectReason: string;
  [property: string]: any;
}

export type MerchantDetailAccountBankDTO = {
  id: string;
  /** 默认银行 */
  preset?: boolean;
  /** 账户名称 */
  accountName?: string;
  /** 开户银行 */
  openAccountBank?: string;
  /** 银行账号 */
  bankAccount?: string;
};

export type MailingInfoDTO = {
  id: string;
  /** 省Id */
  provinceId?: string;
  /** 省名称 */
  provinceName?: string;
  /** 市Id */
  cityId?: string;
  /** 市名称 */
  cityName?: string;
  /** 区Id */
  areaId?: string;
  /** 区名称 */
  areaName?: string;
  /** 街道Id */
  townId?: string;
  /** 街道名称 */
  townName?: string;
  /** 联系人 */
  contactName?: string;
  /** 详细地址 */
  detailAddress?: string;
  /** 联系电话 */
  mobile?: string;
  /** 寄件/收件 */
  type?: number;
};

export interface MerchantDetailDTO {
  id: string;
  distributorTenantId: string;
  distributorTenantName: string;
  supplierTenantId: string;
  supplierTenantName: string;
  cooperateStatus: number;
  cooperateStatusDesc: string;
  lastProxyDelivery: boolean;
  lastProxyDeliveryDesc: string;
  rejectMode: number;
  rejectModeDesc: string;
  rejectReason: string;
  distributorTenantApplyInfo: string;
  distributorTenantContact: string;
  distributorTenantMobile: string;
  merchantBaseInfo: MerchantBaseInfo;
  cooperationDetailList: CooperationDetailList[];
  merchantContactInfo: MerchantContactInfo;
  /** 寄件信息 */
  sendMailingInfoList: MailingInfoDTO[];
  /** 收件信息 */
  receiveMailingInfoList: MailingInfoDTO[];
  tagList: TagList[];
  /** 财务-银行信息 */
  accountBankList?: MerchantDetailAccountBankDTO[];
  /** 财务信息 */
  financeInfoVO?: {
    /** 税号 */
    taxNumber?: string;
    /** 开户银行 */
    openingBank?: string;
    /** 银行账号 */
    bankAccount?: string;
    /** 电话 */
    mobile: string;
    /** 开户详细地址 */
    detailAddress?: string;
    /** 开户地址省 */
    provinceId?: string;
    /** 开户地址市 */
    cityId?: string;
    /** 开户地址区 */
    areaId?: string;
    /** 开户地址县 */
    townId?: string;
  };
}

interface TagList {
  id: string;
  tagName: string;
  tagType: number;
  tenantId: string;
  createUserId: string;
  createUserName: string;
  modifiedUserId: string;
  modifiedUserName: string;
  gmtCreate: string;
  gmtModified: string;
}

export interface MerchantContactInfo {
  contactName: string;
  mobile: string;
  addressId: string;
  detailAddress: string;
  cascadeNodeIdList?: string[];
}

export interface SupplierMerchantInviteParams {
  /**
   * 业务用途
   */
  businessPurpose?: number;
  /**
   * id
   */
  id?: string;
  /**
   * 销售id
   */
  saleId: string;
  /**
   * 销售名称
   */
  saleName: string;
  [property: string]: any;
}

export type BasicSupplierMerchantApplyCooperationParams = {
  /**
   * 客户审核合作信息
   */
  distributorTenantApplyInfo?: string;
  /**
   * 客户联系人姓名
   */
  distributorTenantContact: string;
  /**
   * 客户联系电话
   */
  distributorTenantMobile: string;
  /**
   * id
   */
  id?: string;
  /**
   * 供应商租户id
   */
  supplierTenantId: string;
};

export type BasicSupplierMerchantSelectInputParams = {
  searchKey?: string;
  cooperationStatus?: CooperativeStatusEnum;
  enable?: boolean;
  /** 0-供应商；1-物流商；2-全部（默认不传为0） */
  supplierType?: number;
  /** 客户类型：1:普通供应商，2：出版社，3：印刷厂 */
  merchantSupplierTypeList?: number[];
};

/***供应商合作状态查询 */
export type BasicSupplierMerchantGetRelationStatusParams = {
  id: string;
  cooperationStatus: CooperativeStatusEnum;
  distributorTenantApplyInfo: string;
  distributorTenantContact: string;
  distributorTenantMobile: string;
};

export type BasicSupplierMerchantInviteRegisterPrintingHouse = {
  id: string;
  inviteMode: number;
  mobile: number;
  smsCode: number;
};

export type BasicSupplierMerchantInviteRegisterPrinting = {
  id: string;
  inviteMode: number;
  printingHouseTenantId: number;
};

export type SkuItemList = {
  /**
   * 商品id
   */
  spuId: string;
  /**
   * 规格id
   */
  skuId: string;
  /**
   * 指定折前单价
   */
  prePrice?: number;
  /**
   * 指定折扣
   */
  discount?: number;
};

export type SupplierPriceBookListParams = {
  /**
   * 页码
   */
  page: number;
  /**
   * 展示数
   */
  pageSize: number;
  /**
   * 供应商
   */
  supplierId?: string;
  /**
   * 商品编码匹配类型 0 模糊匹配 1 完全匹配
   */
  spuNoVagueType?: number;
  /**
   * 商品编码
   */
  spuNoList?: string[];
  /**
   * 商品名称
   */
  spuName?: string;
  /**
   * 规格编码匹配类型 0 模糊匹配 1 完全匹配
   */
  skuNoVagueType?: number;
  /**
   * 规格编码
   */
  skuNoList?: string[];
  /**
   * 规格名称
   */
  skuName?: string;
};

export type SupplierPriceBookVO = {
  /**
   * 指定折扣
   */
  discount?: number;
  /**
   * 主键id
   */
  id: string;
  /**
   * 供应商名称
   */
  merchantCustomName?: string;
  /**
   * 供应商编码
   */
  merchantNo?: string;
  /**
   * 指定折前单价
   */
  prePrice?: number;
  /**
   * 最近采购折扣
   */
  recentPurchaseDiscount?: number;
  /**
   * 最近采购单价
   */
  recentPurchasePrice?: number;
  /**
   * 最近采购时间
   */
  recentPurchaseTime?: string;
  /**
   * 规格id
   */
  skuId?: string;
  /**
   * 规格名称
   */
  skuName?: string;
  /**
   * 规格编码
   */
  skuNo?: string;
  /**
   * 规格图
   */
  skuPic?: string;
  /**
   * 商品id
   */
  spuId?: string;
  /**
   * 商品名称
   */
  spuName?: string;
  /**
   * 商品编码
   */
  spuNo?: string;
  /**
   * 供应商基础信息id
   */
  supplierId?: number;
  /**普通商品的url */
  specPicUrlList?: { url?: string }[];
  /**  */
  goodsId?: string;
  /**商品类型 */
  type: number;
  /**商品名称 */
  goodsName?: string;
  /**商品类型列表 */
  goodsType?: number;
  /**组合商品的url */
  firstMainPicUrl?: string;
  /** 固定成本价 */
  referenceCost?: number;
  /** 最低售价 */
  lowestPrice?: number;
};

/** 客户下拉额外的属性 */
export type SupplierExtraType = {
  /** 供应商来源 */
  source?: MerchantSourceTypeEnum;
  /** 是否开启协同 */
  billSynergy?: boolean;
  relationId?: number;
  distributorStockSync?: boolean;
};

export interface BasicSupplierMerchantSelectInputVO {
  /** 供应商名称 */
  key: string;
  /** 供应商id */
  value: string;
  extra?: SupplierExtraType | string;
  billSynergy?: boolean;
  source?: MerchantSourceTypeEnum;
  /** 状态 */
  enable?: boolean;
}
