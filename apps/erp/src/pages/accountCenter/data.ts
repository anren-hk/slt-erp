/** 会员认证状态 */
export enum VerificationStatus {
  未认证 = 0,
  认证通过 = 1,
  开户失败 = 2,
  待预校验完成 = 3,
  待确认授权支付协议 = 4,
  预校验成功 = 5,
  预校验失败 = 6,
  已注销 = 7,
}

export enum PayPasswordStatus {
  未设置支付密码 = 0,
  已设置支付密码未锁定 = 1,
  已设置支付密码已锁定 = 2,
}

export const PWD_PATTERN = /^\d{6}$/;
