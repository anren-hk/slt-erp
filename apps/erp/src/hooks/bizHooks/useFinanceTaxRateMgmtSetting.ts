import { useActions, useOpenTaxRate } from '@/store/system';
import { useQuery } from '@slt/net-query';
import { iacTenantTaxRateQuery } from '@slt/services';
import { useEffect } from 'react';

/** 获取税率管理设置 */
export const useFinanceTaxRateMgmtSetting = () => {
  const { setOpenTaxRate } = useActions();
  const openTaxRate = useOpenTaxRate();

  const { response, isLoading: echoLoading } = useQuery(
    iacTenantTaxRateQuery(),
  );

  useEffect(() => {
    if (response?.success) {
      setOpenTaxRate(!!response?.data);
    }
  }, [response, setOpenTaxRate]);

  return {
    echoLoading,
    openTaxRate,
    setOpenTaxRate,
  };
};
