/** 认证状态筛选 */
export enum AuthStatusEnum {
  '待审核' = 1,
  '审核不通过' = 2,
}

/** 认证状态表格回显 */
export enum AuthStatusTableEnum {
  '待审核' = 1,
  '审核不通过' = 2,
  '审核通过' = 3,
}

/** 认证信息类型 */
export enum AuthInfoTypeEnum {
  '待处理' = 1,
  '审核通过' = 2,
}

/** 详情页面认证状态 */
export enum VerificationStatusEnum {
  '未认证' = 0,
  '待审核' = 1,
  '审核不通过' = 2,
  '已认证' = 3,
}
