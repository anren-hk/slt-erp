import { useCallback } from 'react';
import { type FormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { financeSettleAccountGetAccountSettleType } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  form: FormInstance;
  /**收/付款账户字段名 */
  accountField?: string;
  /**结算方式字段名 */
  settlementTypeField?: string;
};

/**单据-收/付款账户改变后查询默认结算方式*/
export const useQuerySettlementTypeByAccountId = (props: Props) => {
  const {
    form,
    accountField = 'paymentAccount',
    settlementTypeField = 'settlementType',
  } = props;

  const { mutate: queryAccountSettleType } = useMutation(
    financeSettleAccountGetAccountSettleType,
  );

  /**付款账户改变-设置默认结算方式 */
  const getAccountSettleType = useCallback(
    async (accountId?: string) => {
      if (accountId) {
        const res = await queryAccountSettleType(accountId);
        if (res.success && res.data) {
          const { settleTypeConfigId } = res.data;
          const settlementType = form.getFieldValue(settlementTypeField);
          if (settleTypeConfigId && !settlementType) {
            form.setFieldValue(settlementTypeField, settleTypeConfigId);
          }
        }
      }
    },
    [form, queryAccountSettleType, settlementTypeField],
  );

  const onPaymentAccountChange = useCallback(
    (values: CommonRecord) => {
      if (accountField in values) {
        void getAccountSettleType(values[accountField]);
      }
    },
    [accountField, getAccountSettleType],
  );

  return {
    /**付款账户改变后查询默认结算方式 */
    onPaymentAccountChange,
  };
};
