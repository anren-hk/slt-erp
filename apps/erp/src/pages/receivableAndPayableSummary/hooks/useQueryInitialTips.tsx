import { type NewFormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  financeContrastCustomerOpeningCount,
  financeContrastSupplierOpeningCount,
} from '@slt/services';
import type { BooleanNumber } from '@slt/utils';
import { useCallback, useState } from 'react';
import type { ReconciliationFormValues } from '../types';

type Props = {
  isClient: boolean;
  form: NewFormInstance<ReconciliationFormValues>;
};

export const useQueryInitialTips = (props: Props) => {
  const { form, isClient } = props;

  const [containOpening, setContainOpening] = useState<BooleanNumber>(0); // 查询包含期初单

  const { mutate: getCustomerOpeningCount } = useMutation(
    financeContrastCustomerOpeningCount,
  );
  const { mutate: getSupplierOpeningCount } = useMutation(
    financeContrastSupplierOpeningCount,
  );

  /** 查询对账客户/供应商未对账完成的期初单数量 */
  const handleGetOpeningCount =
    useCallback(async (): Promise<BooleanNumber> => {
      const { customerIds } = form.getFieldsValue();
      const value = customerIds?.value;
      const request = isClient
        ? getCustomerOpeningCount
        : getSupplierOpeningCount;
      const res = await request({ customerIds: [value] });
      if (res.success && res.data) {
        return res.data;
      }
      return 0;
    }, [getCustomerOpeningCount, getSupplierOpeningCount, form, isClient]);

  // 查询前判断是否自动带出未对账完成期初单
  const beforeTriggerQuery = useCallback(
    async (cb: () => void) => {
      const openingCount = await handleGetOpeningCount();
      setContainOpening(openingCount);
      cb();
    },
    [handleGetOpeningCount],
  );

  return {
    containOpening,
    setContainOpening,
    beforeTriggerQuery,
  };
};
