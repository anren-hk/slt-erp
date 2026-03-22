export type AccountBalanceInfoDTO = {
  balance?: string;
  frozenBalance?: string;
  settleBalance?: string;
};

/** 金融业务弹窗组件通用ref */
export type FinanceModalCommonRef = {
  onShow: () => void;
  onCancel: () => void;
};
