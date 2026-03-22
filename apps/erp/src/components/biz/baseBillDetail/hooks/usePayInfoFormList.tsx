import { Form, type FormInstance, type FormItemConfigDTO } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  financeSettleAccountGetAccountSettleType,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
} from '@slt/services';
import { BillTypeEnum, maxInputPrice } from '@slt/utils';
import { useCallback, useMemo } from 'react';

type Props = {
  billType: BillTypeEnum;
  type: 'add' | 'edit' | 'view';
  form: FormInstance;
};

export const usePayInfoFormList = (props: Props) => {
  const { billType, type, form } = props;

  const isView = type === 'view';

  const businessType = Form.useWatch('businessType', form);
  const customer = Form.useWatch('customer', form);

  const billTypeName = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return '收';
      case BillTypeEnum['费用单']:
        return '付';
    }
  }, [billType]);

  const settlementRequired = useMemo(() => {
    return Boolean(!customer?.value);
  }, [customer]);

  const { mutate: queryAccountSettleType } = useMutation(
    financeSettleAccountGetAccountSettleType,
  );

  const onSettleAccountChange = useCallback(
    async (value?: CommonRecord) => {
      if (value?.value) {
        const response = await queryAccountSettleType(value.value);
        if (response.success && response.data) {
          const { settleTypeConfigId, settleConfigName } = response.data;
          if (settleTypeConfigId && settleConfigName) {
            form.setFieldValue('settlement', {
              label: settleConfigName,
              value: settleTypeConfigId,
            });
          } else {
            form.setFieldValue('settlement', undefined);
          }
        }
      }
    },
    [form, queryAccountSettleType],
  );

  const payInfoFormList = useMemo((): FormItemConfigDTO[] => {
    return [
      {
        type: 'bankAccountSelect',
        key: 'settleAccount',
        fieldProps: {
          disabled: isView,
          request: financeSettleAccountSelectInput,
          params: {
            enable: true,
          },
          labelInValue: true,
          onChange: onSettleAccountChange,
        },
        formItemProps: {
          name: 'settleAccount',
          label: `${billTypeName}款账户`,
          rules: [
            {
              required: settlementRequired,
              message: '请选择' + `${billTypeName}款账户`,
            },
            {
              validator: (_, value) => {
                if (
                  !settlementRequired &&
                  form.getFieldValue('totalAmount') &&
                  !value
                ) {
                  return Promise.reject(
                    new Error('请选择' + `${billTypeName}款账户`),
                  );
                }
                return Promise.resolve();
              },
            },
          ],
        },
      },
      {
        type: 'inputNumber',
        key: 'totalAmount',
        fieldProps: {
          disabled: isView,
          placeholder: '请输入',
          precision: 2,
          // min: 0,
          max: maxInputPrice,
        },
        formItemProps: {
          name: 'totalAmount',
          label: `${billTypeName}款金额`,
          rules: [{ required: settlementRequired }],
        },
      },
      {
        type: 'settlementMethodSelect',
        key: 'settlement',
        fieldProps: {
          labelInValue: true,
          disabled: isView,
          request: financeSettleTypeConfigSelectInput,
          params: {
            enable: true,
          },
        },
        formItemProps: {
          name: 'settlement',
          label: '结算方式',
        },
      },
    ];
  }, [billTypeName, form, isView, onSettleAccountChange, settlementRequired]);

  return { payInfoFormList };
};
