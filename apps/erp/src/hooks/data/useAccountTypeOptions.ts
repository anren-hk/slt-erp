import { useQuery } from '@slt/net-query';
import { financeSettleAccountTypes } from '@slt/services';

/**
 * 获取结算方式下拉数据
 */
export const useAccountTypeOptions = () => {
  const { data = [] } = useQuery(financeSettleAccountTypes({}));
  return { data };
};
