/**
 * 部门树数据DTO
 */
export type DepartmentListAllDTO = {
  key: string;
  title: string;
  extra: {
    num: number;
  };
  children?: DepartmentListAllDTO[];
};

/**
 * 职员数据DTO
 */
export type DepartmentUserDTO = {
  /** 是否超级管理员 */
  admin?: boolean;
  createUserName: string;
  departmentId?: number;
  departmentName?: string;
  enable: boolean;
  enableValue: string;
  gmtCreate: string;
  id: string;
  lastLoginTime: string;
  loginOpen: boolean;
  loginOpenValue: string;
  mobile: string;
  remark: string;
  roleNames: string | null;
  roleList:
    | {
        id: string;
        roleName: string;
        sort: number;
      }[]
    | null;
  showName: string;
  userNo: string;
  wxBind?: boolean;
  password?: string;
  dataPermissionBasicVO: {
    wholeShop: boolean;
    wholeWarehouse: boolean;
    wholeDistributor: boolean;
    wholeSupplier: boolean;
    shopList?: {
      dataId: string;
      dataName: string;
      hasPermission?: boolean;
    }[];
    warehouseList?: {
      dataId: string;
      dataName: string;
      hasPermission?: boolean;
    }[];
    distributorList?: {
      dataId: string;
      dataName: string;
      hasPermission?: boolean;
    }[];
    supplierList?: {
      dataId: string;
      dataName: string;
      hasPermission?: boolean;
    }[];
  };
};

export type DepartmentInfoDTO = {
  departmentName: string;
  departmentId: string;
};

export type DepartmentStaffUserParams = {
  id?: string;
  /** 所属部门 */
  departmentId?: number | string;
  /** 职员姓名 */
  showName: string;
  /** 职员编号 */
  userNo: string;
  /** 手机号 */
  contactMobile?: string;
  /** 备注 */
  remark?: string;
  /** 是否允许登录 */
  loginOpen: boolean;
  /** 登录账号名 */
  loginName?: string;
  /** 登录手机号 */
  mobile?: string;
  /** 登录密码 */
  password?: string;
  /** 绑定角色 */
  roleIds?: string;
  /** 是否绑定全部客户 */
  wholeDistributor?: boolean;
  /** 绑定客户id */
  distributorIds?: string;
  /** 是否绑定全部店铺 */
  wholeShop?: boolean;
  /** 绑定店铺id */
  shopIds?: string;
  /** 是否绑定全部供应商 */
  wholeSupplier?: boolean;
  /** 绑定供应商id */
  supplierIds?: string;
  /** 是否绑定全部仓库 */
  wholeWarehouse?: boolean;
  /** 绑定仓库id */
  warehouseIds?: string;
};
