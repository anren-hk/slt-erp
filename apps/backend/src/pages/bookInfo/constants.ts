export enum MyBookInfoSourceType {
  '我创建的' = 'myCreate',
  '我纠错的' = 'myCorrect',
}

export const myBookInfoSourceTypeOptions = [
  {
    label: '我创建的',
    value: MyBookInfoSourceType['我创建的'],
  },
  {
    label: '我纠错的',
    value: MyBookInfoSourceType['我纠错的'],
  },
];

export enum AuditStatus {
  '待审核' = 0,
  '审核通过' = 1,
  '审核不通过' = 2,
}

export const auditStatusOptions = [
  {
    label: '待审核',
    value: AuditStatus['待审核'],
  },
  {
    label: '审核通过',
    value: AuditStatus['审核通过'],
  },
  {
    label: '审核不通过',
    value: AuditStatus['审核不通过'],
  },
];

export enum AuditType {
  '新增' = 1,
  '变更' = 2,
}

export const auditTypeOptions = [
  {
    label: '新增',
    value: AuditType['新增'],
  },
  {
    label: '变更',
    value: AuditType['变更'],
  },
];
