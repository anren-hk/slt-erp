import { AuthStatusTypeEnum } from './type';
export const authStatusTagsInfo = {
  [AuthStatusTypeEnum.未认证]: {
    text: '未认证',
    color: 'warning',
    operationText: '去认证',
  },
  [AuthStatusTypeEnum.已认证]: {
    text: '已认证',
    color: 'success',
    operationText: '查看认证信息',
  },
  [AuthStatusTypeEnum.待审核]: {
    text: '待审核',
    color: 'processing',
    operationText: '查看认证信息',
  },
  [AuthStatusTypeEnum.审核不通过]: {
    text: '审核不通过',
    color: 'error',
    operationText: '修改认证信息',
  },
};

export enum CompanyAuthenticationStatusEnum {
  未认证 = 0,
  待审核 = 1,
  审核不通过 = 2,
  已认证 = 3,
}

/** 认证类型 */
export enum AuthTypeEnum {
  企业实名 = 1,
  平台供货 = 2,
}
