import { type FormItemConfigDTO, type NewFormInstance } from '@slt/base-ui';
import {
  BillBusinessType,
  type CommonSelectEnum,
  enumToOptions,
  getDateTimeRangesMap,
} from '@slt/utils';
import {
  SettlementTypeByClientEnum,
  SettlementTypeBySupplierEnum,
  type FinanceAdvanceFinanceBillFrom,
} from './types';
import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';
import type { SetStateAction } from 'react';
import { getBillTypeOptions, getBusinessDataByBillData } from '@/utils/bill';
import {
  statementCustomerQueryPage,
  statementSupplierQueryPage,
} from '@slt/services';
import { StatementTableSelect } from './components/statementTableSelect/StatementTableSelect';
import type { YTRequest } from '@slt/net';

export const billTypeNameKeys = [
  '其他收入单',
  '销售退货单',
  '销售出库单',
  '费用单',
  '调账单',
  '采购入库单',
  '采购退货单',
  '期初应收单',
  '期初应付单',
];

/** 付款单需隐藏的单据业务类型 */
export const paymentBillFilterBusinessTypes = [
  BillBusinessType['销售退货单直营退货'],
  BillBusinessType['销售退货单线下退货'],
  BillBusinessType['应收调账'],
  BillBusinessType['其他收入单现金收入'],
  BillBusinessType['费用单现金费用'],
  BillBusinessType['销售出库单网店售后'],
  BillBusinessType['销售出库单网店直营'],
  BillBusinessType['销售出库单线下'],
];

/** 收款单需隐藏的单据业务类型 */
export const receiveBillFilterBusinessTypes = [
  BillBusinessType['其他收入单现金收入'],
  BillBusinessType['应付调账'],
  BillBusinessType['费用单现金费用'],
];

export const getSettlementDetailConfig = (options: {
  isPay?: boolean;
  businessDetailSettlementType: number;
  customer?: CommonSelectEnum<string>;
  businessTypes: CommonSelectEnum<BillBusinessType>[];
  isViewPage: boolean;
  form: NewFormInstance<FinanceAdvanceFinanceBillFrom>;
  setBusinessTypes: React.Dispatch<
    SetStateAction<CommonSelectEnum<BillBusinessType>[]>
  >;
}): FormItemConfigDTO[] => {
  const {
    isPay,
    businessDetailSettlementType,
    customer,
    businessTypes,
    form,
    isViewPage,
    setBusinessTypes,
  } = options;
  const nameKeys = billTypeNameKeys.filter((key) =>
    isPay
      ? !['期初应收单'].includes(key)
      : !['采购入库单', '采购退货单', '期初应付单'].includes(key),
  );
  const apiTableSelectRequest = isPay
    ? statementSupplierQueryPage
    : statementCustomerQueryPage;
  const statementNameText = isPay ? '供应商' : '客户';
  const billTypeOptions = getBillTypeOptions(nameKeys);
  const configList: FormItemConfigDTO[] = [
    {
      key: 'businessDetailSettlementType',
      type: 'select',
      formItemProps: {
        label: '结算方式',
        name: 'businessDetailSettlementType',
        initialValue: SettlementTypeBySupplierEnum.按条件结算,
      },
      fieldProps: {
        options: isPay
          ? enumToOptions(SettlementTypeBySupplierEnum)
          : enumToOptions(SettlementTypeByClientEnum),
        disabled: isViewPage,
      },
    },
  ];
  if (businessDetailSettlementType === 1) {
    configList.push(
      {
        key: 'businessDetailBillTime',
        type: 'rangePicker',
        formItemProps: {
          label: '时间范围',
          name: 'businessDetailBillTime',
          initialValue: getDateTimeRangesMap().currentDay,
          rules: [{ required: true, message: '请选择时间范围' }],
        },
        fieldProps: {
          disabled: isViewPage,
          format: defaultDateFormat.day,
          fieldNames: {
            start: 'businessDetailBillTimeStart',
            end: 'businessDetailBillTimeEnd',
          },
        },
      },
      {
        formItemProps: {
          label: '单据类型',
          name: 'businessDetailBillTypes',
        },
        key: 'businessDetailBillTypes',
        type: 'select',
        fieldProps: {
          disabled: isViewPage,
          placeholder: '请选择单据类型',
          mode: 'multiple',
          allowClear: true,
          maxTagCount: 'responsive',
          options: billTypeOptions,
          onChange: (keys: string[]) => {
            if (!keys.length) {
              setBusinessTypes([]);
              form.setFieldValue('businessDetailBusinessTypes', undefined);
              return;
            }

            const businessTypes = getBusinessDataByBillData(
              keys,
              billTypeOptions,
              'businessTypes',
            );

            const hideBusinessTypes = isPay
              ? paymentBillFilterBusinessTypes
              : receiveBillFilterBusinessTypes;
            const businessTypeOptions = businessTypes.filter(
              (r) => !hideBusinessTypes.includes(r.value),
            );

            setBusinessTypes(businessTypeOptions);
          },
        },
      },
      {
        formItemProps: {
          label: '业务类型',
          name: 'businessDetailBusinessTypes',
        },
        key: 'businessDetailBusinessTypes',
        type: 'select',
        fieldProps: {
          disabled: isViewPage,
          placeholder: '请先选择单据类型',
          allowClear: true,
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: businessTypes,
        },
      },
    );
  } else {
    configList.push({
      key: 'businessDetailStatementId',
      formItemProps: {
        label: `${statementNameText}对账单`,
        name: 'businessDetailStatementId',
        rules: [
          { required: true, message: `请选择${statementNameText}对账单` },
        ],
      },
      renderFormItem: () => {
        return (
          <StatementTableSelect
            request={
              apiTableSelectRequest as (
                params?: CommonRecord,
              ) => YTRequest<CommonRecord>
            }
            customer={customer}
            isPay={isPay}
            isViewPage={isViewPage}
          />
        );
      },
    });
  }
  return configList;
};
