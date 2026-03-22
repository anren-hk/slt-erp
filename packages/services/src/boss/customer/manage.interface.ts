import type { CommonRecord } from '@slt/base-utils';
import type { BooleanNumber } from '@slt/utils';
import type { CommonTableRequestParams } from '../../common.types';

/** 客户管理-业务人员参数 */
export type BusinessUserParams = {
  /** 商务经理id */
  businessManagerUserId?: string;
  /** 商务专员id */
  businessSpecialistUserId?: string;
  /** 产品运营id */
  productOperationsUserId?: string;
  /** 技术支持id */
  technicalSupportUserId?: string;
};

/** 客户管理-业务人员信息 */
export type BusinessUserDTO = BusinessUserParams & {
  /** 商务经理名字 */
  businessManagerUserName?: string;
  /** 商务专员名字 */
  businessSpecialistUserName?: string;
  /** 产品运营名字 */
  productOperationsUserName?: string;
  /** 技术支持名字 */
  technicalSupportUserName?: string;
};

/** 客户标签 */
export type CustomerTagVO = {
  businessId?: number;
  createUserId?: number;
  createUserName?: string;
  delete?: boolean;
  gmtCreate?: string;
  gmtModified?: string;
  id: string;
  modifiedUserId?: number;
  modifiedUserName?: string;
  tagId: number;
  tagName: string;
  tagType: number;
};

/** 客户管理-详情 */
export type CustomerManageDetailDTO = BusinessUserDTO & {
  id: number;
  /** 是否已启用 */
  enable?: BooleanNumber;
  /** 客户id */
  tenantId?: number;
  /** 客户编码 */
  tenantNo?: string;
  /** 用户名 */
  loginName?: string;
  /** 公司名字 */
  tenantName?: string;
  /** 联系人 */
  contacts?: string;
  /** 到期时间 */
  expirationDate?: string;
  /** 用户来源 1-邀请注册 2-自主注册 3-后台注册 */
  registerSource?: number;
  /** 注册端口 1-PC 2-小程序 */
  registerPort?: number;
  /** 注册时间 */
  gmtCreate?: string;
};

/** 新增客户 */
export type CustomerManageCreateParams = BusinessUserParams & {
  /** 用户名 */
  loginName?: string;
  /** 公司名 */
  tenantName?: string;
  /** 联系人 */
  contacts?: string;
  /** 手机号 */
  mobile?: string;
  /** 密码 */
  password?: string;
  /** 所属身份 */
  tenantType?: number;
};

/** 单条编辑客户数据 */
export type CustomerManageUpdateParams = BusinessUserParams & {
  /** 客户id */
  tenantId: number | string;
  /** 公司名 */
  tenantName?: string;
  /** 联系人 */
  contacts?: string;
  /** 手机号 */
  mobile?: string;
};

/** 批量修改业务人员 */
export type CustomerManageUpdateBusinessPersonParams = BusinessUserParams & {
  /** 客户id集合 */
  tenantIds?: string;
};

export type BossCustomerManagePageParams = CommonTableRequestParams &
  CommonRecord & {
    /**
     * 商品经理
     */
    businessManagerUserIds?: number[];
    /**
     * 商务专员
     */
    businessSpecialistUserIds?: number[];
    /**
     * 联系人
     */
    contacts?: string;
    /**
     * 账号状态
     */
    enable?: number;
    /**
     * 注册时间-结束
     */
    gmtCreateEnd?: string;
    /**
     * 注册时间-开始
     */
    gmtCreateStart?: string;
    /**
     * 租户ids
     */
    iacTenantIds?: string;
    /**
     * 账号名称
     */
    loginName?: string;
    /**
     * 手机号
     */
    mobile?: string;
    /**
     * 平台标签
     */
    platformTagIdList?: number[];
    /**
     * 产品运营
     */
    productOperationsUserIds?: number[];
    /**
     * 注册端口 1-PC 2-小程序
     */
    registerPorts?: number[];
    /**
     * 用户来源 1-邀请注册 2-自主注册 3-后台注册
     */
    registerSources?: number[];
    /**
     * 技术支持
     */
    technicalSupportUserIds?: number[];
    /**
     * 公司名称
     */
    tenantName?: string;
    /**
     * 客户标签
     */
    tenantTagIdList?: number[];
    /**
     * 认证状态 0-未认证 1-已认证 2-认证中
     */
    verificationStatues?: number[];
  };

export type BossCustomerManagePageVO = {
  /** 免密登录 */
  allowFreeLogin?: boolean;
  /** 允许申请免密登录 */
  allowApplyFreeLogin?: boolean;
  /** 免密登录审核账号名称 */
  freeLoginCheckUserName?: string;
  /**
   * 商务经理id
   */
  businessManagerUserId?: number;
  /**
   * 商务经理名字
   */
  businessManagerUserName?: string;
  /**
   * 商务专员id
   */
  businessSpecialistUserId?: number;
  /**
   * 商务专员名字
   */
  businessSpecialistUserName?: string;
  /**
   * 联系人
   */
  contacts?: string;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 是否删除
   */
  delete?: boolean;
  /**
   * 是否已启用
   */
  enable?: boolean;
  /**
   * 到期时间
   */
  expirationDate?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 客户id
   */
  id: string;
  /**
   * 邀请人id
   */
  inviteUserId?: number;
  /**
   * 邀请人名字
   */
  inviteUserName?: string;
  /**
   * 用户名，即主账号登录名
   */
  loginName?: string;
  /**
   * 手机号
   */
  mobile?: string;
  /**
   * 更新人ID
   */
  modifiedUserId?: number;
  /**
   * 更新人名称
   */
  modifiedUserName?: string;
  /**
   * 平台标签
   */
  platformTagUnionList?: CustomerTagVO[];
  /**
   * 产品运营id
   */
  productOperationsUserId?: number;
  /**
   * 产品运营名字
   */
  productOperationsUserName?: string;
  /**
   * 注册端口 1-PC 2-小程序
   */
  registerPort?: number;
  /**
   * 注册端口描述 1-PC 2-小程序
   */
  registerPortDesc?: string;
  /**
   * 用户来源 1-邀请注册 2-自主注册 3-后台注册
   */
  registerSource?: number;
  /**
   * 用户来源描述 1-邀请注册 2-自主注册 3-后台注册
   */
  registerSourceDesc?: string;
  /**
   * 注册选择身份 1-分销商 2-供应商 3-两者皆是 4-运营平台
   */
  registerType?: number;
  /**
   * 技术支持id
   */
  technicalSupportUserId?: number;
  /**
   * 技术支持名字
   */
  technicalSupportUserName?: string;
  /**
   * 公司名字
   */
  tenantName?: string;
  /**
   * 租户标签
   */
  tenantTagUnionList?: CustomerTagVO[];
  /**
   * 租户类型 1-供应商 2-分销商 4-运营平台
   */
  tenantType?: number;
  /**
   * 是否测试租户
   */
  test?: boolean;
  /**
   * 认证状态 0-未认证 1-已认证 2-认证中
   */
  verificationStatus?: number;
  /**
   * 认证类型 0-企业实名 1-平台供货
   */
  verificationTypes?: number[];
};
