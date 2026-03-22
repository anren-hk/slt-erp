/**
 * 基于AI生成的租户DTO
 * 注：租户就是企业
 */
export type TenantDTO = {
  id: string; // 租户ID
  delete: boolean; // 是否删除
  gmtCreate: string; // 创建时间
  gmtModified: string; // 修改时间
  createUserId: string; // 创建用户ID
  createUserName: string; // 创建用户名
  tenantType: number; // 租户类型
  tenantName: string; // 租户名称
  tenantLogo?: string; // 租户logo
  mobile: string; // 联系电话
  contacts: string; // 联系人
  enable: boolean; // 是否启用
  expirationDate: string; // 到期时间
  loginName: string; // 登录名
  businessManagerUserId: string; // 业务经理用户ID
  businessSpecialistUserId: string; // 业务专员用户ID
  productOperationsUserId: string; // 产品运营用户ID
  technicalSupportUserId: string; // 技术支持用户ID
  verificationStatus: number; // 验证状态
  registerSource: number; // 注册来源
  inviteUserId: string; // 邀请用户ID
  inviteUserName: string; // 邀请用户名
  registerPort: number; // 注册端口
  registerType: number; // 注册类型
  test: boolean; // 是否测试
  registerPortDesc: string; // 注册端口描述
  registerSourceDesc: string; // 注册来源描述
};

/** 租户（企业）信息，数据更新请求参数 */
export type RequestIacTenantUpdateParams = {
  /**
   * 联系人
   */
  contacts?: string;
  /**
   * 公司logo
   */
  tenantLogo?: string;
  /**
   * 公司名称
   */
  tenantName: string;
};
