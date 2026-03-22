import type { YTRequest } from '@slt/net';
import type {
  FundMemberSelectDTO,
  MemberAccountJourAmountSumDTO,
  MemberAccountJourListPageDTO,
  MemberAccountJourListPageParams,
} from './account.type';

/** 金融-账户中心-收支明细 */
export const fundMemberAccountJourListPage = (
  data?: MemberAccountJourListPageParams,
): YTRequest<MemberAccountJourListPageDTO> => {
  return {
    url: '/fund/member/account/jour/list/page',
    data,
  };
};

/** 金融-账户中心-收支明细-合计 */
export const fundMemberAccountJourAmountSum = (
  data?: MemberAccountJourListPageParams,
): YTRequest<MemberAccountJourAmountSumDTO> => {
  return {
    url: '/fund/member/account/jour/amount/sum',
    data,
  };
};

/** 金融-账户中心-收支明细-交易方下拉 */
export const fundMemberSelectInput = (data?: {
  searchKey?: string;
}): YTRequest<FundMemberSelectDTO[]> => {
  return {
    url: '/fund/member/select/input',
    data,
  };
};
