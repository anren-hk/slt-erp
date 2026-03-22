import type { YTRequest } from '@slt/net';
import type {
  RoleLikeNameDTO,
  RoleListAllDTO,
  RoleListGlobalResourceDTO,
  RoleListResourceDTO,
  RoleListUserDTO,
} from './role.interface';
import type { DepartmentUserDTO } from './department.interface';

/**
 * 角色搜索下拉数据
 */
export const roleListAll = (): YTRequest<RoleListAllDTO[]> => ({
  url: '/iac/role/list/all',
});

/**
 * 角色搜索下拉数据
 */
export const roleLikeNameNormal = (params: {
  searchKey?: string;
}): YTRequest<RoleLikeNameDTO[]> => ({
  url: '/iac/role/like/name/normal',
  data: params,
});

/**
 * 角色新增
 */
export const roleAdd = (params: { roleName: string }): YTRequest<boolean> => ({
  url: '/iac/role/add',
  data: params,
});

/**
 * 角色复制
 */
export const roleCopy = (params: {
  roleId: string;
  roleName: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/copy',
  data: params,
});

/**
 * 角色修改名称
 */
export const roleUpdate = (params: {
  id: string;
  roleName: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/update',
  data: params,
});

/**
 * 角色拖拽排序
 */
export const roleSort = (params: { ids: string[] }): YTRequest<boolean> => ({
  url: '/iac/role/sort',
  data: params,
});

/**
 * 角色删除
 */
export const roleDelete = (params: { id: string }): YTRequest<boolean> => ({
  url: '/iac/role/delete',
  data: params,
});

/**
 * 角色功能权限管理查询
 */
export const roleListResource = (params: {
  id: string;
}): YTRequest<RoleListResourceDTO[]> => ({
  url: '/iac/role/list/resource',
  data: params,
});

/**
 * 角色权限管理保存
 */
export const roleSaveResource = (params: {
  id: string;
  ids: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/list/resource/save',
  data: params,
});

/**
 * 角色成员查询
 */
export const roleListUser = (params: {
  id: string;
}): YTRequest<RoleListUserDTO[]> => ({
  url: '/iac/role/list/user',
  data: params,
});

/**
 * 角色管理-移除职员
 */
export const roleListUserDelete = (params: {
  roleId: string;
  userIds: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/list/user/delete',
  data: params,
});

/**
 * 角色全局权限查询
 */
export const roleListGlobalResource = (params: {
  id: string;
}): YTRequest<RoleListGlobalResourceDTO[]> => ({
  url: '/iac/role/list/global/resource',
  data: params,
});

/**
 * 角色全局权限保存
 */
export const roleListGlobalResourceSave = (params: {
  id: string;
  ids: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/list/global/resource/save',
  data: params,
});

/**
 * 角色成员管理-新增职员时的查询
 */
export const departmentBossRoleListUsers = (params: {
  enable?: boolean;
  roleId: string;
  departmentId: string;
  userNoOrNameOrMobile: string;
}): YTRequest<DepartmentUserDTO[]> => ({
  url: '/iac/department/boss/role/list/users',
  data: params,
});

/**
 * 角色成员管理-新增职员
 */
export const roleListUserAdd = (params: {
  roleId: string;
  userIds: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/list/user/add',
  data: params,
});

/**
 * 角色成员管理-新增职员
 */
export const roleManageSave = (params: {
  id: string;
  resourceIds: string;
  globalResourceIds?: string;
  userIds: string;
}): YTRequest<boolean> => ({
  url: '/iac/role/manage/save',
  data: params,
});
