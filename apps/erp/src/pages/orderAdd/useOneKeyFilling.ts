import { Form, type FormInstance } from '@slt/base-ui';
import { useCallback } from 'react';
import type { SalesOrderAddFormProps } from './type';

/**
 * 一键填充
 */
export const useOneKeyFilling = (
  form: FormInstance<SalesOrderAddFormProps>,
) => {
  const saleOrderFinanceRequest = Form.useWatch(
    'saleOrderFinanceRequest',
    form,
  );

  const handleOneKeyFilling = useCallback(
    (fieldKey: string) => {
      const { totalReceiveAmount, purchasePayAmount } =
        saleOrderFinanceRequest || {};
      switch (fieldKey) {
        case 'receiveAmount': {
          form.setFieldValue(
            ['saleOrderFinanceRequest', 'receiveAmount'],
            totalReceiveAmount,
          );
          break;
        }
        case 'purchaseRealPayAmount': {
          form.setFieldValue(
            ['saleOrderFinanceRequest', 'purchaseRealPayAmount'],
            purchasePayAmount,
          );
          break;
        }
      }
    },
    [form, saleOrderFinanceRequest],
  );

  return {
    handleOneKeyFilling,
  };
};
