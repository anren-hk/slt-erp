import {
  InputNumber,
  Select,
  Flex,
  inputNumberProps,
  useAuthProps,
  Space,
} from '@slt/base-ui';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { maxInputPrice } from '@slt/utils';
import type { CombinationGoodsFormData } from '../../types';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';
import { PriceType } from '../keyInfo/PriceInput';

interface SelectInputValue {
  type: PriceType;
  value?: number;
}

interface PriceInputProps {
  value?: SelectInputValue;
  onChange?: (value: SelectInputValue) => void;
  autoCalculatedValue?: number;
  placeholder?: string;
  precision?: number;
  disabled?: boolean;
  filedKey?: string;
  autoText?: string;
  primaryId?: string | null;
  handleFormValuesChange?: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<void>;
}

export const SelectInput: React.FC<PriceInputProps> = ({
  value,
  onChange,
  placeholder = '请输入',
  precision = 2,
  disabled = false,
  handleFormValuesChange,
  filedKey = 'price',
  autoText = '自动计算',
  primaryId,
}) => {
  const { hasAuth: hasViewFixedCostAuth } = useAuthProps({
    authId: authIdsMap.combinationGoods.viewFixedCost, // 组合商品查看固定成本价权限ID
  });
  const priceTypeOptions = useMemo(
    () => [
      { label: autoText, value: PriceType.AUTO },
      { label: '手动录入', value: PriceType.MANUAL },
    ],
    [autoText],
  );

  const [internalValue, setInternalValue] = useState<SelectInputValue>({
    type: PriceType.AUTO,
    value: undefined,
  });

  // 当外部value变化时更新内部状态
  useEffect(() => {
    if (value) {
      setInternalValue(value);
    }
  }, [value]);

  const handlePriceTypeChange = useCallback(
    async (newPriceType: PriceType) => {
      const newValue: SelectInputValue = {
        type: newPriceType,
        value: internalValue.value,
      };
      setInternalValue(newValue);
      onChange?.(newValue);
      await handleFormValuesChange?.({
        [filedKey]: newValue as unknown as Partial<CombinationGoodsFormData>,
      });
    },
    [internalValue.value, onChange, handleFormValuesChange, filedKey],
  );

  const handleValueChange = useCallback(
    (newValue: number) => {
      const updatedValue: SelectInputValue = {
        ...internalValue,
        value: newValue,
      };

      setInternalValue(updatedValue);
      onChange?.(updatedValue);
    },
    [internalValue, onChange],
  );

  const isInputDisabled = disabled || internalValue.type === PriceType.AUTO;
  const displayValue = internalValue.value;

  return (
    <Flex vertical>
      <Space.Compact>
        <Select
          value={internalValue.type}
          onChange={handlePriceTypeChange}
          options={priceTypeOptions}
          style={{
            width: 115,
            borderRadius: 'none',
          }}
          disabled={disabled}
        />

        <InputNumber
          precision={precision}
          value={displayValue}
          onChange={handleValueChange}
          placeholder={placeholder}
          max={maxInputPrice}
          title={displayValue ?? '-'}
          min={0}
          disabled={isInputDisabled}
          style={{ flex: 1, borderRadius: 'none' }}
        />
      </Space.Compact>
    </Flex>
  );
};
