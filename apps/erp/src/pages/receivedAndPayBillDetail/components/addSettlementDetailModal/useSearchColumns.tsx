import {
  getBillTypeOptions,
  getBusinessDataByBillData,
  getSourceDataByBillData,
} from '@/utils/bill';
import { type FormInstance, type IOption } from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { iacUserSelectInputMore } from '@slt/services';
import { BillBusinessType, type CommonSelectEnumString } from '@slt/utils';
import { useCallback, useState, useMemo } from 'react';

/** 付款单需隐藏的单据业务类型 */
export const paymentBillFilterBusinessTypes = [
  BillBusinessType['销售退货单直营退货'],
  BillBusinessType['销售退货单供销退货'],
  BillBusinessType['销售退货单线下退货'],
  BillBusinessType['应收调账'],
];
/** 收款单需隐藏的单据业务类型 */
export const receiveBillFilterBusinessTypes = [
  BillBusinessType['其他收入单现金收入'],
  BillBusinessType['应付调账'],
];

export const useSearchColumns = (props: {
  form: FormInstance;
  isPay?: boolean;
}) => {
  const { isPay } = props;

  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [createTypeList, setCreateTypeList] = useState<IOption[]>([]);

  const billTypeOptions = useMemo(() => {
    const nameKeys = [
      '其他收入单',
      '销售退货单',
      '销售出库单',
      '费用单',
      '调账单',
      '采购入库单',
      '采购退货单',
    ].filter((key) =>
      isPay ? [] : !['采购入库单', '采购退货单'].includes(key),
    );
    const options = getBillTypeOptions(nameKeys);

    return options;
  }, [isPay]);

  const handleBillTypesChange = useCallback(
    (keys: string[]) => {
      if (!billTypeOptions) {
        return;
      }

      const sourceTypeOptions = getSourceDataByBillData(
        keys,
        billTypeOptions,
        'sourceTypes',
      );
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
      setCreateTypeList(sourceTypeOptions);
    },
    [billTypeOptions, isPay],
  );

  const searchColumns = useMemo((): QueryFormListItem[] => {
    return [
      {
        formItemProps: {
          label: '时间范围',
          name: 'timeRange',
        },
        key: 'timeRange',
        type: 'rangePicker',
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择时间',
          allowClear: true,
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
        },
      },
      {
        type: 'batchInput',
        key: 'billNoList',
        formItemProps: {
          label: '单据编号',
          name: 'billNoList',
        },
        fieldProps: {
          placeholder: '请输入单据编号',
          allowClear: true,
          vagueTypeName: 'billNoMatchType',
        },
      },
      {
        type: 'collection',
        fieldProps: {
          nameOptions: [
            {
              type: 'batchInput',
              formItemProps: {
                label: '原始订单号',
                name: 'resourcePlatformBillNoList',
              },
              fieldProps: {
                placeholder: '请输入',
                allowClear: true,
                showConfig: false,
              },
            },
            {
              type: 'batchInput',
              formItemProps: {
                label: '内部订单号',
                name: 'resourceBillNoList',
              },
              fieldProps: {
                placeholder: '请输入',
                allowClear: true,
                showConfig: false,
              },
            },
            {
              type: 'batchInput',
              formItemProps: {
                label: '线上交易单号',
                name: 'resourceOnlineBillNoList',
              },
              fieldProps: {
                placeholder: '请输入',
                allowClear: true,
                showConfig: false,
              },
            },
          ],
        },
      },
      {
        key: 'shopIds',
        type: 'shopSelect',
        formItemProps: {
          label: '店铺',
          name: 'shopIds',
        },
        fieldProps: {
          placeholder: '请选择店铺',
          mode: 'multiple',
          maxTagCount: 'responsive',
        },
      },
      {
        formItemProps: {
          label: '单据类型',
          name: 'billTypes',
        },
        key: 'billTypes',
        type: 'select',
        fieldProps: {
          placeholder: '请选择单据类型',
          mode: 'multiple',
          allowClear: true,
          maxTagCount: 'responsive',
          options: billTypeOptions,
          onChange: handleBillTypesChange,
        },
      },
      {
        formItemProps: {
          label: '业务类型',
          name: 'businessTypes',
        },
        key: 'businessTypes',
        type: 'select',
        fieldProps: {
          placeholder: '请选择业务类型',
          allowClear: true,
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: businessTypes,
        },
      },
      {
        type: 'select',
        key: 'sourceTypes',
        formItemProps: {
          label: '单据来源',
          name: 'sourceTypes',
        },
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: createTypeList,
        },
      },
      {
        key: 'salesManIds',
        type: 'staffSelect',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          allowClear: true,
          placeholder: '请选择业务员',
          fieldNames: { label: 'label', value: 'value' },
          request: iacUserSelectInputMore,
        },
        formItemProps: {
          label: '业务员',
          name: 'salesManIds',
        },
      },
    ];
  }, [billTypeOptions, businessTypes, createTypeList, handleBillTypesChange]);

  return { searchColumns };
};
