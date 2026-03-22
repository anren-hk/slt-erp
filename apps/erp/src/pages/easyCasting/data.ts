/** 易投流授信状态 */
export enum ShulianLoanState {
  未申请 = 1,
  申请中 = 2,
  正常 = 3,
  使用中 = 4,
  冻结 = 5,
  审核驳回 = 6,
}

/** 易投流借款图标链接 */
export const loanIcon = {
  /** 待还、已结清 */
  common:
    'https://cdn12.bookln.cn/226739117_746_671_14b3d5785247-4a61-8285-9a579f6c2dfb.png',
  /** 逾期 */
  overdue:
    'https://cdn12.bookln.cn/226739117_752_720_93d27b24fc08-4e8c-a946-7cc5df511a21.png',
};

/** 借款状态 */
export enum LoanStatusType {
  '正常' = 1,
  '逾期' = 2,
  '坏账' = 3,
  '已结清' = 4,
  '未生效' = 5,
  '已失效' = 6,
}

/** 所有借款状态 */
export const allLoanStatuses = [
  LoanStatusType['正常'],
  LoanStatusType['逾期'],
  LoanStatusType['坏账'],
  LoanStatusType['已结清'],
  LoanStatusType['未生效'],
  LoanStatusType['已失效'],
].join();

/** 借款订单-放款状态 */
export enum ViewLoanStatus {
  '已放款' = 1,
  '放款中' = 2,
  '借款失败' = 3,
}

export const backgroundImgUrl =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_39cf2b0baf3a-41ff-a691-b6169ac889d5.png';

/** 易投流-已冻结 */
export const easyCastingFrozenImgUrl =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_b8d2f06973f6-45c7-a616-82f2cf3817e9.png';

export const easyCastingBorrowImgUrl =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_8dc804092808-413b-be8c-68867849d40c.png';

export const easyCastingRepayImgUrl =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_f6cb3d1c8751-48be-894d-6301f01812ab.png';

export enum ActionCode {
  '还款账单' = 'billList',
  '借款订单' = 'loanOrderList',
  '还款记录' = 'repaymentRecordList',
}

export const settlementProtocolLink = {
  资金监管协议:
    'https://staticcdn.shuliantong.cn/fund/fund-loan-supervision.pdf',
  连带责任保证书:
    'https://staticcdn.shuliantong.cn/fund/fund-loan-guarantee.pdf',
  信息查询即使用授权委托书:
    'https://staticcdn.shuliantong.cn/fund/fund-loan-power-of-attorney.pdf',
  易投流借款协议:
    'https://staticcdn.shuliantong.cn/fund/fund-loan-agreement.pdf',
};
