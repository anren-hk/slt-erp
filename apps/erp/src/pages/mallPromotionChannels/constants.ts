/** 认证状态 */
export enum VerificationStatusEnum {
  '未认证' = 0,
  '已认证' = 1,
  '认证中' = 2,
}

/** 用户来源 */
export enum RegisterSourceEnum {
  '邀请注册' = 1,
  '自主注册' = 2,
  '后台注册' = 3,
}

/** 注册端口 */
export enum RegisterPortEnum {
  'PC' = 1,
  '小程序' = 2,
  'H5' = 3,
}

export enum AnnouncementTypeEnum {
  '版本更新' = 1,
  '系统公告' = 2,
}

export const calculateMethodOptions = [
  {
    label: '版本更新',
    value: AnnouncementTypeEnum.版本更新,
  },
  {
    label: '系统公告',
    value: AnnouncementTypeEnum.系统公告,
  },
];

export enum PushPageTypeEnum {
  'ERP首页' = 1,
  '选品市场首页' = 2,
}

export const pushPageOptions = [
  {
    label: 'ERP首页',
    value: PushPageTypeEnum.ERP首页,
  },
  {
    label: '选品市场首页',
    value: PushPageTypeEnum.选品市场首页,
  },
];

export enum PublishStatusTypeEnum {
  '已发布' = 1,
  '未发布' = 0,
}

export enum OperationTypeEnum {
  '注册' = 1,
  '访问分销商城' = 2,
  '查看推广商品详情' = 3,
  '加分销' = 4,
}

export const operationTypeOptions = [
  {
    label: '注册',
    value: OperationTypeEnum.注册,
  },
  {
    label: '访问分销商城',
    value: OperationTypeEnum.访问分销商城,
  },
  {
    label: '查看推广商品详情',
    value: OperationTypeEnum.查看推广商品详情,
  },
  {
    label: '加分销',
    value: OperationTypeEnum.加分销,
  },
];

export enum OperatorSourceEnum {
  'PC' = 1,
}

export const operatorSourceOptions = [
  {
    label: 'PC',
    value: OperatorSourceEnum.PC,
  },
];

export enum StatusEnum {
  '启用' = 1,

  '停用' = 0,
}
