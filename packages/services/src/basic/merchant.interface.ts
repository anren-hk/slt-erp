import type { StrOption } from '@slt/base-ui';

export interface MerchantRelationSaveParams {
  /**
   * 四级地址id，1,2,3,4 每一级的id,用逗号分隔
   */
  addressId?: string;
  /**
   * 联系人
   */
  contactName?: string;
  /**
   * 合作详情
   */
  cooperationDetailList: CooperationDetailList[];
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 分销等级，新增客户必填
   */
  distributorLevel?: string;
  /**
   * 是否极速代发，新增客户必填
   */
  lastProxyDelivery?: boolean;
  /**
   * 客户名称
   */
  merchantCustomName: string;
  /**
   * 客户编码
   */
  merchantNo: string;
  /**
   * 商家简称
   */
  merchantShortName?: string;
  /**
   * 商家类型，1-供应商 2-客户
   */
  merchantType: number;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 备注
   */
  remark: string;
  /**
   * 销售人员id
   */
  saleId?: string;
  /**
   * 销售人员名称
   */
  saleName: string;
  /**
   * 拼音码
   */
  spellCode: string;
  /**
   * 标签集合
   */
  tagIdList?: string[];
  [property: string]: any;
}

export interface CooperationDetailList {
  /**
   * 业务用途 ，1-线上代发 2-线上分销 3-线下采购 4-机器人抓单 5-机器人推单
   */
  businessPurpose: number;
  /**
   * 业务用途id
   */
  id?: string;
  [property: string]: any;
}

export interface MerchantRelationUpdateParams {
  /**
   * 四级地址id，只要最后一级的id
   */
  addressId?: string;
  /**
   * 联系人
   */
  contactName?: string;
  /**
   * 合作详情
   */
  cooperationDetailList: CooperationDetailList[];
  /**
   * 详细地址
   */
  detailAddress?: string;
  /**
   * 分销等级，新增客户必填
   */
  distributorLevel?: string;
  /**
   * 是否极速代发，新增客户必填
   */
  lastProxyDelivery?: boolean;
  /**
   * 客户名称
   */
  merchantCustomName: string;
  /**
   * 客户编码
   */
  merchantNo: string;
  /**
   * 商家简称
   */
  merchantShortName?: string;
  /**
   * 商家类型，1-供应商 2-客户
   */
  merchantType: number;
  /**
   * 联系电话
   */
  mobile?: string;
  /**
   * 备注
   */
  remark: string;
  /**
   * 销售人员id
   */
  saleId?: string;
  /**
   * 销售人员名称
   */
  saleName: string;
  /**
   * 拼音码
   */
  spellCode: string;
  /**
   * 标签集合
   */
  tagIdList?: string[];
  [property: string]: any;
}

export type MerchantInfoParam = {
  /**
   * 申请信息
   */
  applyInfo?: string;
  /**
   * 联系人
   */
  contact: string;
  /**
   * 手机号
   */
  mobile: string;
  [property: string]: any;
};

export type MerchantGetDefaultReceiveMailingInfo = {
  cascadeNodeList?: StrOption[];
  detailAddress?: string;
  contactName?: string;
  mobile?: string;
};

export type MerchantRelationImportParams = {
  /** 文件名称 */
  fileName: string;
  /** 文件上传到oss返回的地址 */
  fileUrl: string;
  /** 导入类型 1-空值过滤不更新 2-空值覆盖更新 optType = 2时必传 */
  importType?: number;
  /** 商家类型 1-供应商 2-客户 */
  merchantType: number;
  /** 操作类型 1-新增 2-修改 */
  optType: number;
};
