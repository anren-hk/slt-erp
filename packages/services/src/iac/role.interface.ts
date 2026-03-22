/**
 * 角色下拉接口DTO
 */
export type RoleLikeNameDTO = {
  key: string;
  value: string;
  extra: any;
};

/**
 * 角色查询树接口DTO
 */
export type RoleListAllDTO = {
  id: string;
  roleName: string;
  sort: number;
  /** 超级管理员 */
  admin: boolean;
  /** 普通管理员 */
  normalAdmin: boolean;
};

export type RoleListResourceDTO = {
  key: string;
  title: string;
  leaf: boolean;
  extra: {
    permission: boolean;
    sort: number;
    type: number;
    scan?: boolean;
  };
  children: RoleListResourceDTO[];
};

export type RoleListGlobalResourceDTO = {
  id: string;
  globalResourceName: string;
  permission: boolean;
};

export type RoleListUserDTO = {
  contactMobile?: string;
  id: string;
  mobile?: string;
  showName?: string;
  userNo: string;
};
