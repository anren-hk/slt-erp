import dayjs from 'dayjs';

/** 认证状态 */
export enum VerificationStatusEnum {
  '未认证' = 0,
  '已认证' = 1,
  '认证中' = 3,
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

export enum IsTestAccount {
  '否' = 0,
  '是' = 1,
}

export const registerTimePresets = [
  {
    label: '今天',
    value: [dayjs().startOf('d'), dayjs().endOf('day')],
  },
  {
    label: '昨天',
    value: [
      dayjs().subtract(1, 'days').startOf('day'),
      dayjs().subtract(1, 'days').endOf('day'),
    ],
  },
  {
    label: '近7天',
    value: [dayjs().subtract(6, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    label: '最近一个月',
    value: [dayjs().subtract(29, 'day').startOf('day'), dayjs().endOf('day')],
  },
  {
    label: '最近三个月',
    value: [dayjs().subtract(89, 'day').startOf('day'), dayjs().endOf('day')],
  },
];
