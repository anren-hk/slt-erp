import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import type {
  LoginAccountInfoDTO,
  UserBakResetPwdParams,
  UserLikeNameDTO,
  UserSelectInputMoreDTO,
} from './user.interface';

/** 登录用户信息获取 */
export const userInfo = (): YTRequest<LoginAccountInfoDTO> => {
  return {
    url: '/iac/user/info',
    data: {},
  };
};

/** 获取登录状态 */
export const userLoginStatus = (): YTRequest<boolean> => {
  return {
    url: '/iac/user/login/status',
    data: {},
  };
};

/**
 * 根据名称查询职员通用接口（只包含启用的）
 */
export const userLikeName = (params: {
  searchKey?: string;
}): YTRequest<UserLikeNameDTO[]> => {
  return {
    url: '/iac/user/query/name',
    data: params,
  };
};

/**
 * 根据名称查询职员通用接口，包含停用职员
 */
export const userAllLikeName = (params: {
  searchKey?: string;
}): YTRequest<UserLikeNameDTO[]> => {
  return {
    url: '/iac/user/all/query/name',
    data: params,
  };
};

/** 个人中心-用户更换头像 */
export const userEditPhoto = (data: { smallPhoto: string }) =>
  net.fetch<boolean>({
    url: '/iac/user/edit/photo',
    data,
  });

/** 个人中心-用户更换登录密码 */
export const userEditPwd = (data: {
  encryptPassword: string;
  encryptCheckPassword: string;
}) =>
  net.fetch<boolean>({
    url: '/iac/user/edit/pwd',
    data,
  });

/** 个人中心-用户更换账号名称 */
export const userEditLoginName = (data: { loginName: string }) =>
  net.fetch<boolean>({
    url: '/iac/user/edit/login/name',
    data,
  });

/** 个人中心-用户更换登录手机号 */
export const userEditMobile = (data: {
  mobile: string;
  smsCode: string;
  oldSmsCode: string;
}) =>
  net.fetch<boolean>({
    url: '/iac/user/edit/mobile',
    data,
  });

/** 客户管理-重置密码 */
export const userBakResetPwd = (params: UserBakResetPwdParams) =>
  net.fetch<boolean>({
    url: '/iac/user/bak/reset/pwd',
    data: params,
  });

/**
 * 业务员-下拉框数据源
 */
export const iacUserSelectInputMore = (data?: {
  searchKey?: string;
}): YTRequest<UserSelectInputMoreDTO> => {
  return {
    url: '/iac/user/search/input/more',
    data,
  };
};

/** 根据用户名模糊查询 */
export const iacUserQueryName = (data?: {
  searchKey?: string;
}): YTRequest<any> => {
  return {
    url: '/iac/user/query/name',
    data,
  };
};
