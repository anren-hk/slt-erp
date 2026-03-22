import type { UserType } from '@slt/utils';

export interface UserLikeNameDTO {
  key: string;
  value: string;
}

export type LoginAccountInfoDTO = {
  userId: number;
  /** 公司名 */
  contacts?: string;
  /** 员工姓名 */
  showName?: string;
  /** 账号名 */
  loginName?: string;
  /** 手机号 */
  mobile?: string;
  /***管理员手机号 */
  adminMobile?: string;
  /** 密码 */
  encryptPassword?: string;
  /** 租户id */
  tenantId?: number;
  /** 联系人 */
  tenantName?: string;
  /** 所属身份  */
  tenantType?: UserType;
  /** 是否管理员 */
  admin?: boolean;
  /** 头像链接 */
  smallPhoto?: string;
  /** 部门 */
  departmentName?: string;
  /** 角色 */
  roleNames?: string;
  /** 是否绑定微信 */
  wxBind?: boolean;
  /** 是否显示个人信息模块 */
  showPersonalCenter?: boolean;
  /**订单导出包含收货信息时是否需要验证码校验，仅第一次需要 */
  allowExport: number;
  /** 免密登录的信息 */
  freeLoginApplyList?: {
    applyId: string;
    bossUserId: string;
    bossUserName: string;
  }[];
  /** 是否开启金融服务 */
  openFinance?: boolean;
  /** 全局权限控制id列表 */
  globalResourceIds?: string;
};

export type UserBakResetPwdParams = {
  tenantId: number | string;
  /** 手机号 */
  mobile?: string;
  /** 验证码 */
  smsCode: string;
  /** 新密码 */
  encryptPassword?: string;
  /** 确认密码 */
  encryptCheckPassword?: string;
};

export type CustomerManageUserRoleDTO = {
  id?: string;
  roleName?: string;
};

export type CustomerManageUsersDTO = {
  id: number;
  /** 创建时间 */
  gmtCreate?: string;
  /** 更新时间 */
  gmtModified?: string;
  /** 创建人ID */
  createUserId?: number;
  /** 创建人名称 */
  createUserName?: string;
  /** 更新人ID */
  modifiedUserId?: number;
  /** 更新人名称 */
  modifiedUserName?: string;
  /** 租户id */
  tenantId?: number;
  /** 用户编号 */
  userNo?: string;
  /** 登录用户名 */
  loginName?: string;
  /** 联系手机号 */
  contactMobile?: string;
  /** 显示用户名 */
  showName?: string;
  /** 邮箱 */
  email?: string;
  /** 是否超级管理员 */
  admin?: boolean;
  /** 是否允许登录 */
  loginOpen?: boolean;
  /** 登录手机号 */
  mobile?: string;
  /** 登录密码 */
  password?: string;
  /** 是否已启用 */
  enable?: boolean;
  /** 角色 */
  roleList: CustomerManageUserRoleDTO[];
};

export interface UserSelectInputMoreItemDTO {
  label: string;
  value: string;
  contactMobile?: string;
  /** 状态 */
  enable?: boolean;
}

export interface UserSelectInputMoreDTO {
  tableList: UserSelectInputMoreItemDTO[];
}
