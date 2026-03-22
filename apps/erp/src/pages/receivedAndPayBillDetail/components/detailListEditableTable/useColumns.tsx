import { Select, type EditableTableProps } from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import {
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
} from '@slt/services';
import { maxInputPrice } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';

export const useColumns = (props: {
  basicDisabled: boolean;
  value?: CommonRecord[];
  isRequired?: boolean;
}) => {
  const { basicDisabled, value = [], isRequired } = props;

  const columns = useMemo((): EditableTableProps<
    Record<string, CommonRecord>
  >['columns'] => {
    return [
      {
        title: '账号名称',
        key: 'accountName',
        valueType: 'bankAccountSelect',
        width: 280,
        fieldProps: {
          request: financeSettleAccountSelectInput,
          labelInValue: true,
          disabled: basicDisabled,
          params: {
            enable: true,
          },
        },
        formItemProps: {
          rules: [{ required: isRequired, message: '请选择账号名称' }],
          validateTrigger: ['onChange', 'onBlur'],
          style: { width: '100%' },
        },
        fieldPropsWithRecord: (record: CommonRecord) => {
          return {
            customizeOptions: (data: { key: string; value: string }[]) => {
              return data.map((item) => {
                const isDisabled = Boolean(
                  value.find((valueItem) => {
                    return (
                      valueItem.accountId === item.value &&
                      record.accountId !== item.value
                    );
                  }),
                );
                return (
                  <Select.Option
                    {...item}
                    disabled={isDisabled}
                    value={item.value}
                    key={item.value}
                  >
                    {item.key}
                  </Select.Option>
                );
              });
            },
          };
        },
        editable: true,
      },
      {
        title: '账号编码',
        key: 'accountNo',
        editable: false,
        width: 280,
      },
      {
        title: '结算方式',
        key: 'settlementType',
        valueType: 'settlementMethodSelect',
        width: 280,
        fieldProps: {
          labelInValue: true,
          disabled: basicDisabled,
          request: financeSettleTypeConfigSelectInput,
          params: {
            enable: true,
          },
        },
        editable: true,
        formItemProps: {
          style: { width: '100%' },
        },
      },
      {
        title: '金额',
        key: 'amount',
        valueType: 'inputNumber',
        width: 280,
        fieldProps: {
          precision: 2,
          stringMode: true,
          disabled: basicDisabled,
          max: maxInputPrice,
        },
        formItemProps: {
          validateFirst: true,
          rules: [
            { required: isRequired, message: '请输入金额' },
            {
              validator: (_, value) => {
                /**非必填，但不能填0 */
                if (!isNil(value) && toNumber(value) === 0) {
                  return Promise.reject(new Error('金额不能为0'));
                }
                return Promise.resolve();
              },
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
          style: { width: '100%' },
        },
        editable: true,
      },
      {
        title: '明细备注',
        key: 'remark',
        valueType: 'input',
        editable: true,
        width: 280,
        fieldProps: {
          disabled: basicDisabled,
          maxLength: 60,
        },
        formItemProps: {
          rules: [
            {
              max: 60,
              message: '最多输入60个字符',
            },
          ],
          style: { width: '100%' },
        },
      },
    ];
  }, [basicDisabled, isRequired, value]);

  return { columns };
};
