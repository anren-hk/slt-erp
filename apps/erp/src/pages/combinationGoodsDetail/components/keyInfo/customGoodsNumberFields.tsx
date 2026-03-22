import {
  InputNumber,
  Select,
  Flex,
  inputNumberProps,
  Form,
  type IOption,
} from '@slt/base-ui';
import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { maxInputPrice, negativeInputPrice } from '@slt/utils';
import type { GoodsInfoFieldCustomDetailSource } from '@slt/services';
import { retainNumberFourDecimal } from '@slt/base-utils';
import { isEqual } from 'lodash-es';
export enum PriceType {
  AUTO = 0,
  MANUAL = 1,
}

export interface InputValue {
  type: PriceType;
  value?: number;
}

interface PriceInputProps {
  value?: InputValue;
  onChange?: (value: InputValue) => void;
  precision?: number;
  disabled?: boolean;
  isDistributionType?: boolean;
  fieldData?: GoodsInfoFieldCustomDetailSource[];
  fieldName?: string[];
  handleFormValuesChange?: (values: any) => void;
  isViewMode: boolean;
  isEditMode: boolean;
}

export const CustomGoodsNumberFields: React.FC<PriceInputProps> = ({
  value,
  onChange,
  disabled = false,
  isDistributionType = false,
  fieldData,
  handleFormValuesChange,
  fieldName,
  isViewMode,
}) => {
  const form = Form.useFormInstance();

  const [internalValue, setInternalValue] = useState<InputValue>({
    type: PriceType.MANUAL,
    value: undefined,
  });

  const goodsCombinationList = Form.useWatch('goodsCombinationList', form) as {
    customFieldValueList: { fieldCode?: string; fieldValue?: string }[];
    goodsNum: number;
  }[];

  const priceTypeOptions = useMemo(
    () =>
      (fieldData ?? [])
        .map((item) => ({
          label: item.extra,
          value: item.code,
          key: item.desc,
        }))
        .toSorted((a, b) => b.value - a.value),
    [fieldData],
  );

  const calculateTotalValue = useCallback(
    (type: PriceType) => {
      const currentValueType = priceTypeOptions?.find(
        (item) => (item.value as unknown) === type,
      );
      if (currentValueType?.value === PriceType.MANUAL) {
        return undefined;
      }

      const hasValidField = goodsCombinationList?.some((item) =>
        item?.customFieldValueList?.some(
          (field) =>
            field.fieldCode === currentValueType?.key && field.fieldValue,
        ),
      );
      if (!hasValidField) {
        return undefined;
      }

      const total = goodsCombinationList?.reduce((total, item) => {
        const fieldValue = item?.customFieldValueList?.find(
          (field) => field.fieldCode === currentValueType?.key,
        )?.fieldValue;

        return total + (Number(fieldValue) || 0) * (Number(item.goodsNum) || 0);
      }, 0);
      return retainNumberFourDecimal(total);
    },
    [goodsCombinationList, priceTypeOptions],
  );

  useEffect(() => {
    if (isDistributionType) {
      if (value) {
        setInternalValue(value);
      }

      return;
    }

    if (!priceTypeOptions.length) {
      return;
    }

    const defaultType = priceTypeOptions[0].value;
    const defaultOption = {
      type: defaultType,
    };

    if (value) {
      setInternalValue(value);
      const isExist = priceTypeOptions.find(
        (item) => item.value === (value.type as number),
      );

      if (!isExist) {
        setInternalValue(defaultOption);
        onChange?.(defaultOption);
      }
    } else {
      setInternalValue(defaultOption);
      onChange?.(defaultOption);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isDistributionType, priceTypeOptions]);

  useEffect(() => {
    if (internalValue.type !== PriceType.MANUAL) {
      const totalValue = calculateTotalValue(internalValue.type);

      setInternalValue((prev) => ({
        ...prev,
        value: totalValue,
      }));

      // 通知外部组件值的变化
      onChange?.({
        type: internalValue.type,
        value: totalValue,
      });
    }
    //eslint-disable-next-line
  }, [goodsCombinationList]);

  const handlePriceTypeChange = useCallback(
    (newPriceType: PriceType) => {
      const newValue: InputValue = {
        type: newPriceType,
        value: internalValue.value,
      };
      if (newPriceType !== PriceType.MANUAL) {
        const totalValue = calculateTotalValue(newPriceType);
        const totalFormValue: InputValue = {
          type: newPriceType,
          value: totalValue,
        };
        setInternalValue(totalFormValue);
        // 通知外部组件值的变化
        onChange?.(totalFormValue);
        if (fieldName) {
          handleFormValuesChange?.({
            [fieldName?.[1]]: totalFormValue,
          });
        }
      } else {
        setInternalValue(newValue);
        onChange?.(newValue);
        if (fieldName) {
          handleFormValuesChange?.({
            [fieldName?.[1]]: newValue,
          });
        }
      }
    },
    [
      internalValue,
      onChange,
      calculateTotalValue,
      handleFormValuesChange,
      fieldName,
    ],
  );

  const isInputDisabled =
    disabled || internalValue.type !== PriceType.MANUAL || isViewMode;
  const displayValue = useMemo(
    () => internalValue.value,
    [internalValue.value],
  );

  const handleValueChange = useCallback(
    (newValue: number) => {
      const updatedValue: InputValue = {
        ...internalValue,
        value: newValue,
      };

      setInternalValue(updatedValue);
      onChange?.(updatedValue);
    },
    [internalValue, onChange],
  );

  return (
    <Flex vertical>
      <Flex>
        {!isDistributionType ? (
          <Select
            placeholder="请选择"
            disabled={isViewMode}
            labelInValue={false}
            value={internalValue.type}
            style={{
              width: 115,
              borderRadius: 'none',
            }}
            onChange={handlePriceTypeChange}
            options={priceTypeOptions}
            showSearch={false}
            allowClear={false}
          />
        ) : null}
        <InputNumber
          value={displayValue}
          placeholder="请输入"
          max={maxInputPrice}
          min={negativeInputPrice}
          {...inputNumberProps.unitPrice}
          disabled={isInputDisabled}
          style={{ flex: 1, borderRadius: 'none' }}
          onChange={handleValueChange}
        />
      </Flex>
    </Flex>
  );
};
