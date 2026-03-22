import type { MerchantSourceTypeEnum, RawValue } from '@slt/utils';
import type { CommonTableResultVO } from '../..';
import type { ResponseHeaderStatisticsData } from '../finance/account.type';

export interface DistributorMerchantListParams {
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
  saleId?: number;
  /**
   * 来源
   */
  source?: number;
  /**
   * 标签idList
   */
  tagIdList?: number[];
  [property: string]: any;
}

export interface DistributorMerchantUpdateEnableParams {
  enable: boolean;
  idList: RawValue[];
  [property: string]: any;
}

export interface DistributorMerchantBatchTagParams {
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

export interface DistributorMerchantBatchUpdateSaleParams {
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

export interface DistributorMerchantListDTO {
  id: string;
  distributorTenantId: string;
  distributorTenantName: string;
  /**
   * 分销合作状态
   * 1-未合作 2-待授权 3-待审核 4-已合作
   */
  cooperateStatus?: number;
  cooperateStatusDesc: string;
  lastProxyDelivery: boolean;
  merchantBaseInfo: MerchantBaseInfo;
  distributorStockSync?: boolean;
  cooperationDetailList: CooperationDetailList[];
  tagList?: TagList[];
}
/** 客户管理列表，数据合计返回字段 */
export interface BasicDistributorMerchantTotalDataResponse {
  id: string;
  /** 合计预收款 */
  totalAdvanceAmount: number;
  /** 合计应收账款 */
  totalReceivableAmount: number;
  /** 合计可用额度 */
  totalUsableCreditAmount: number;
  /** 合计信用额度 */
  totalRemainCreditAmount: number;
  /** 总信用额度 */
  totalCreditLimit: number;
}

interface TagList {
  id: string;
  tagName: string;
}

interface CooperationDetailList {
  id: string;
  businessPurpose: number;
  businessPurposeDesc: string;
}

interface MerchantBaseInfo {
  /** 预收款 */
  totalAdvanceAmount: number;
  /** 应收账款 */
  receivableAmount: number;
  /** 信用余额 */
  usableCreditAmount: number;
  /** 总信用额度 */
  totalCreditLimit: number;
  /** 可用状态 */
  creditEnable: boolean;
  /** 控制信用额度 */
  controlCredit: boolean;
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
  distributorLevel?: number;
  id: string;
  /** 是否开启协同 */
  billSynergy?: boolean;
  /** 信用余额 */
  remainCreditAmount?: number;

  /**邀请人 */
  inviteName?: string;
  merchantCustomerType?: number;
  /** 销售税率 */
  tax?: string | number;
}

export interface DistributorMerchantBatchUpdateDistributorLevelParams {
  idList: string[];
  distributorLevel: string;
  [property: string]: any;
}

export interface DistributorMerchantToCooperationParams {
  /**
   * 邀请码
   */
  inviteCode: string;
  /**
   * 折扣等级id
   */
  distributorLevel?: string;
  /**
   * 是否极速代发
   */
  lastProxyDelivery?: boolean;
  /**
   * 客户名称
   */
  merchantCustomName?: string;
  /**
   * 客户编码
   */
  merchantNo?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 销售id
   */
  saleId?: string;
  /**
   * 销售名称
   */
  saleName?: string;
  tagIdList?: string[];
  relationId?: string;
  [property: string]: any;
}

/** 客户下拉额外的属性 */
export type DistributorExtraType = {
  /** 客户来源 */
  source?: MerchantSourceTypeEnum;
  /** 是否开启协同 */
  billSynergy?: boolean;
  relationId?: number;
  cooperationStatus?: number;
};

export interface BasicDistributorMerchantSelectInputVO {
  /** 客户名称 */
  key: string;
  /** 客户id */
  value: string;
  extra?: DistributorExtraType | string;
  billSynergy?: boolean;
  source?: MerchantSourceTypeEnum;
  /** 状态 */
  enable?: boolean;
}

/** 金额统计表格请求返回参数字段 */
export type ResponseStatisticsTable<T> = ResponseHeaderStatisticsData &
  CommonTableResultVO<T>;
