import type { YTRequest } from '@slt/net';
import type {
  DepartmentStaffUserParams,
  DepartmentInfoDTO,
  DepartmentListAllDTO,
  DepartmentUserDTO,
} from './department.interface';
import type { BatchOperationResultVO } from '../common.types';

/**
 * 获取所有的部门数据
 */
export const departmentListAll = (): YTRequest<DepartmentListAllDTO> => {
  return {
    url: '/iac/department/list/all',
  };
};

/**
 * 部门新增
 */
export const departmentAdd = (params: {
  parentId: string;
  departmentName: string;
}): YTRequest<any[]> => {
  return {
    url: '/iac/department/add',
    data: params,
  };
};

/**
 * 部门编辑
 */
export const departmentRename = (params: {
  id: string;
  departmentName: string;
}): YTRequest<any[]> => {
  return {
    url: '/iac/department/rename',
    data: params,
  };
};

/**
 * 部门排序
 */
export const departmentSort = (params: {
  id: string;
  parentId: string;
  sortedIds: number[];
}): YTRequest<boolean> => {
  return {
    url: '/iac/department/sort',
    data: params,
  };
};

/**
 * 部门删除
 */
export const departmentDelete = (params: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/department/delete',
    data: params,
  };
};

/**
 * 获取所有的职员数据
 */
export const departmentBossListUsers = (): YTRequest<DepartmentUserDTO[]> => {
  return {
    url: '/iac/department/boss/list/users',
  };
};

/**
 * boss后台职员新增
 */
export const departmentBossUserAdd = (
  params: Omit<DepartmentStaffUserParams, 'id' | 'loginName'>,
): YTRequest<boolean> => {
  return {
    url: '/iac/department/boss/user/add',
    data: params,
  };
};

/**
 * erp职员新增
 */
export const departmentErpUserAdd = (
  params: Omit<DepartmentStaffUserParams, 'id'>,
): YTRequest<boolean> => {
  return {
    url: '/iac/department/erp/user/add',
    data: params,
  };
};

/**
 * 职员查询详情
 */
export const departmentBossUserDetail = (params: {
  id: string;
}): YTRequest<DepartmentUserDTO> => {
  return {
    url: '/iac/department/boss/user/detail',
    data: params,
  };
};

/**
 * boss后台职员编辑
 */
export const departmentBossUserUpdate = (
  params: Omit<DepartmentStaffUserParams, 'loginName'>,
): YTRequest<boolean> => {
  return {
    url: '/iac/department/boss/user/update',
    data: params,
  };
};

/**
 * erp职员编辑
 */
export const departmentErpUserUpdate = (
  params: DepartmentStaffUserParams,
): YTRequest<boolean> => {
  return {
    url: '/iac/department/erp/user/update',
    data: params,
  };
};

/**
 * 职员启用
 */
export const departmentBossUserEnable = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/iac/department/boss/user/enable',
    data: params,
  };
};

/**
 * 职员停用
 */
export const departmentBossUserStop = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/iac/department/boss/user/stop',
    data: params,
  };
};

/**
 * 职员删除
 */
export const departmentBossUserDelete = (params: {
  ids: string;
}): YTRequest<BatchOperationResultVO> => {
  return {
    url: '/iac/department/boss/user/delete',
    data: params,
  };
};

/** 查询职员编号是否可用 */
export const userQueryUserNo = (data: {
  id?: string;
  name: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/user/query/user/no',
    data,
  };
};

/** 查询职员编号是否可用 */
export const userQueryMobile = (data: {
  id?: string;
  name: string;
}): YTRequest<boolean> => {
  return {
    url: '/iac/user/query/mobile',
    data,
  };
};

/** 通过职员id查询所属部门信息 */
export const userQueryDepartmentByUser = (data: {
  id?: string | number;
}): YTRequest<DepartmentInfoDTO[]> => {
  return {
    url: '/iac/department/query/by/user',
    data,
  };
};

/** 新增职员时查询店铺、仓库、供应商、分销商基础数据 */
export const iacDepartmentErpAddUserAllBasicData = (): YTRequest<{
  shopList: { dataId: string; dataName: string }[];
  warehouseList: { dataId: string; dataName: string }[];
  distributorList: { dataId: string; dataName: string }[];
  supplierList: { dataId: string; dataName: string }[];
}> => {
  return {
    url: '/iac/department/erp/add/user/all/basic/data',
  };
};
