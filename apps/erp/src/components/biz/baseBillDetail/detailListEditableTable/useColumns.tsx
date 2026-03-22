import { Select, type EditableTableProps, type IOption } from '@slt/base-ui';
import { toNumber } from '@slt/base-utils';
import {
  basicFinanceProjectSelectInput,
  type ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useMemo } from 'react';

export const useColumns = (props: {
  isViewMode: boolean;
  value?: ExpenseAndOtherIncomeBillDetailListParams[];
  billType: BillTypeEnum;
}) => {
  const { isViewMode, value = [], billType } = props;

  const apiSelectFormConfig = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['费用单']:
        return {
          valueType: 'costProjectSelect',
          title: '费用项目',
          fieldProps: {
            request: basicFinanceProjectSelectInput,
            params: {
              enable: true,
              projectType: 2,
              hasSubaccount: false,
              projectNoPrefix: 6006, // 固定传参，只查费用合计项目
            },
          },
        };
      case BillTypeEnum['其他收入单']:
        return {
          valueType: 'incomeProjectSelect',
          title: '收入项目',
          fieldProps: {
            request: basicFinanceProjectSelectInput,
            params: {
              enable: true,
              projectType: 1,
              hasSubaccount: false,
              projectNoPrefix: 6003, // 固定传参，只查其他收入合计项目
            },
          },
        };
    }
  }, [billType]);

  const columns =
    useMemo((): EditableTableProps<ExpenseAndOtherIncomeBillDetailListParams>['columns'] => {
      const title = `${apiSelectFormConfig?.title}名称`;

      return [
        {
          title,
          key: 'account',
          width: 300,
          valueType: apiSelectFormConfig?.valueType,
          fieldProps: {
            ...apiSelectFormConfig?.fieldProps,
            labelInValue: true,
            disabled: isViewMode,
          },
          formItemProps: {
            rules: [
              {
                required: true,
                message: `请选择${title}`,
              },
            ],
            validateTrigger: ['onChange', 'onBlur'],
            style: { width: '100%' },
          },
          fieldPropsWithRecord: (record) => {
            return {
              customizeOptions: (data: IOption[]) => {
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
          title: `${apiSelectFormConfig?.title}编码`,
          key: 'accountNo',
          editable: false,
          width: 300,
        },
        {
          title: '金额',
          key: 'amount',
          width: 300,
          valueType: 'inputNumber',
          fieldProps: {
            precision: 2,
            // min: 0,
            stringMode: true,
            disabled: isViewMode,
          },
          formItemProps: {
            validateFirst: true,
            rules: [
              {
                required: true,
                message: '请输入金额',
              },
              {
                validator: (_, value) => {
                  if (toNumber(value) === 0) {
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
          width: 300,
          valueType: 'input',
          editable: true,
          fieldProps: {
            disabled: isViewMode,
            maxLength: 200,
          },
          formItemProps: {
            rules: [
              {
                max: 200,
                message: '最多输入200个字符',
              },
            ],
            style: { width: '100%' },
          },
        },
      ];
    }, [apiSelectFormConfig, isViewMode, value]);

  return { columns };
};
