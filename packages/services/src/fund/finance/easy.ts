import type { YTRequest } from '@slt/net';
import type {
  FinanceEasyInvestApplyParams,
  FinanceEasyInvestApplyRecordDetailDTO,
  FinanceEasyInvestAssignPlanRepayParams,
  FinanceEasyInvestInfoDTO,
  FinanceEasyInvestInterestCalcParams,
  FinanceEasyInvestInterestCalculateDTO,
  FinanceEasyInvestPageApplyRecordDTO,
  FinanceEasyInvestPageApplyRecordParams,
  FinanceEasyInvestPageCreditDetailDTO,
  FinanceEasyInvestPageRepayPlanDTO,
  FinanceEasyInvestPageRepayPlanParams,
  FinanceEasyInvestPageRepayPlanStatisticalDTO,
  FinanceEasyInvestPageRepayPlanStatisticalParams,
  FinanceEasyInvestPageRepayRecordDTO,
  FinanceEasyInvestPageRepayRecordParams,
  FinanceEasyInvestRateDTO,
} from './easy.type';

/** 金融-易投流-近3日待还和逾期查询弹窗 */
export const fundFinanceEasyInvestRepayOverdueMessageRemind =
  (): YTRequest<string> => {
    return {
      url: '/fund/finance/easy/invest/repay/Overdue/message/remind',
      data: {},
    };
  };

/** 金融-易投流-首页 */
export const fundFinanceEasyInvestInfo =
  (): YTRequest<FinanceEasyInvestInfoDTO> => {
    return {
      url: '/fund/finance/easy/invest/info',
      data: {},
    };
  };

/** 金融-易投流-申请授信额度 */
export const fundFinanceEasyInvestApply = (
  data: FinanceEasyInvestApplyParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/finance/easy/invest/apply',
    data,
  };
};

/** 金融-易投流-借款 */
export const fundFinanceEasyInvestLoan = (data: {
  /** 借款金额 */
  totalPrincipal: number;
}): YTRequest<boolean> => {
  return {
    url: '/fund/finance/easy/invest/loan',
    data,
  };
};

/** 金融-易投流-全部待还列表 */
export const fundFinanceEasyInvestPageRepayPlan = (
  data?: FinanceEasyInvestPageRepayPlanParams,
): YTRequest<FinanceEasyInvestPageRepayPlanDTO> => {
  return {
    url: '/fund/finance/easy/invest/page/repay/plan',
    data,
  };
};

/** 金融-易投流-全部待还统计 */
export const fundFinanceEasyInvestPageRepayPlanStatistical = (
  data: FinanceEasyInvestPageRepayPlanStatisticalParams,
): YTRequest<FinanceEasyInvestPageRepayPlanStatisticalDTO> => {
  return {
    url: '/fund/finance/easy/invest/repay/plan/statistical',
    data,
  };
};

/** 金融-易投流-借款订单 */
export const fundFinanceEasyInvestPageApplyRecord = (
  data?: FinanceEasyInvestPageApplyRecordParams,
): YTRequest<FinanceEasyInvestPageApplyRecordDTO> => {
  return {
    url: '/fund/finance/easy/invest/page/apply/record',
    data,
  };
};

/** 金融-易投流-还款记录 */
export const fundFinanceEasyInvestPageRepayRecord = (
  data?: FinanceEasyInvestPageRepayRecordParams,
): YTRequest<FinanceEasyInvestPageRepayRecordDTO> => {
  return {
    url: '/fund/finance/easy/invest/page/repay/record',
    data,
  };
};

/** 金融-易投流-借款合同详情 */
export const fundFinanceEasyInvestApplyRecordDetail = (data: {
  id: string;
}): YTRequest<FinanceEasyInvestApplyRecordDetailDTO> => {
  return {
    url: '/fund/finance/easy/invest/apply/record/detail',
    data,
  };
};

/** 金融-易投流-唤起还款的校验 */
export const fundFinanceEasyInvestAssignPlanRepay = (
  data: FinanceEasyInvestAssignPlanRepayParams,
): YTRequest<{ ids: string[] }> => {
  return {
    url: '/fund/finance/easy/invest/assign/plan/repay',
    data,
  };
};

/** 金融-易投流-申请授信额度记录 */
export const fundFinanceEasyInvestPageCreditDetail = (data?: {
  financeCreditId: string;
}): YTRequest<FinanceEasyInvestPageCreditDetailDTO> => {
  return {
    url: '/fund/finance/easy/invest/page/credit/detail',
    data,
  };
};

/** 金融-易投流-利率查询 */
export const fundFinanceEasyInvestFinanceRateQuery = (data: {
  financeCreditId: string;
  financeProductCode: string;
}): YTRequest<FinanceEasyInvestRateDTO> => {
  return {
    url: '/fund/finance/easy/invest/finance/rate/query',
    data,
  };
};

/** 金融-易投流-计算利息 */
export const fundFinanceEasyInvestInterestCalculate = (
  data: FinanceEasyInvestInterestCalcParams,
): YTRequest<FinanceEasyInvestInterestCalculateDTO> => {
  return {
    url: '/fund/finance/easy/invest/interest/calculate',
    data,
  };
};
