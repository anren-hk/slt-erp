import {
  Form,
  inputNumberProps,
  type EditableTableProps,
  type FormInstance,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { maxInputPrice, maxInputWeight } from '@slt/utils';
import { useMemo } from 'react';
import { isNil, toNumber } from 'lodash-es';
import type { CombinationGoodsFormData } from '../../types';
import { SelectInput } from './SelectInput';
export const usePriceInfoColumns = (params: {
  isViewMode: boolean;
  form: FormInstance<CombinationGoodsFormData>;
  handleFormValuesChange: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<void>;
}) => {
  const { isViewMode, form, handleFormValuesChange } = params;
  const price = Form.useWatch('price', form);
  const columns = useMemo((): EditableTableProps<CommonRecord>['columns'] => {
    return [
      {
        title: '重量(kg)',
        key: 'weight',
        width: 'action',
        minWidth: 200,
        fieldProps: {
          ...inputNumberProps.weight,
          min: 0,
          max: maxInputWeight,
          precision: 6,
          disabled: isViewMode,
        },
        renderFormItem: () => {
          return (
            <SelectInput
              handleFormValuesChange={handleFormValuesChange}
              disabled={isViewMode}
              filedKey="weight"
              autoText="明细重量"
              precision={6}
            />
          );
        },
      },
      {
        title: '标准售价',
        key: 'standardPrice',
        width: 'action',
        minWidth: 200,
        fieldProps: {
          ...inputNumberProps.discount,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
        renderFormItem: () => {
          return (
            <SelectInput
              handleFormValuesChange={handleFormValuesChange}
              disabled={isViewMode}
              filedKey="standardPrice"
              autoText="明细标准售价"
              precision={2}
            />
          );
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (
                  !isNil(price?.value) &&
                  !isNil(value?.value) &&
                  toNumber(value?.value) > toNumber(price?.value)
                ) {
                  return Promise.reject(new Error('不能超过定价'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
        },
      },
      {
        title: '最低售价',
        key: 'minimumPrice',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
        formItemProps: {
          rules: [
            ({ getFieldValue }) => ({
              validator(_, value) {
                const standardPrice = getFieldValue('standardPrice')?.value as
                  | string
                  | number;
                if (
                  !isNil(value) &&
                  !isNil(standardPrice) &&
                  toNumber(standardPrice) < toNumber(value)
                ) {
                  return Promise.reject(new Error('不能超过标准售价'));
                }
                return Promise.resolve();
              },
            }),
          ],
          dependencies: ['standardPrice'],
          validateTrigger: ['onChange', 'onBlur'],
        },
      },
      {
        title: '基础分销价',
        key: 'basicDistributionPrice',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
        formItemProps: {
          rules: [
            {
              validator: (_, value) => {
                if (
                  !isNil(price?.value) &&
                  !isNil(value) &&
                  toNumber(value) > toNumber(price?.value)
                ) {
                  return Promise.reject(new Error('不能超过定价'));
                } else {
                  return Promise.resolve();
                }
              },
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
        },
      },
      {
        title: '1级分销价',
        key: 'l1',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
      {
        title: '2级分销价',
        key: 'l2',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
      {
        title: '3级分销价',
        key: 'l3',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
      {
        title: '4级分销价',
        key: 'l4',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
      {
        title: '5级分销价',
        key: 'l5',
        valueType: 'inputNumber',
        width: 'remark',
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputPrice,
          disabled: isViewMode,
        },
      },
    ];
  }, [isViewMode, price]);

  return {
    columns,
  };
};
