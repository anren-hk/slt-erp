import {
  Select,
  Flex,
  useAuthProps,
  Space,
  inputNumberProps,
  InputNumber,
  type InputNumberProps,
} from '@slt/base-ui';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { maxInputPrice } from '@slt/utils';
import type { CombinationGoodsFormData } from '../../types';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';
import { InputNumberWithAuth } from '@/components/biz/appConfigForm/formComponents/InputNumberWithAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export enum PriceType {
  AUTO = 1,
  MANUAL = 2,
}

export interface PriceInputValue {
  priceType: PriceType;
  value?: number;
}

interface PriceInputProps {
  costVisibleControl?: boolean;
  value?: PriceInputValue;
  onChange?: (value: PriceInputValue) => void;
  autoCalculatedValue?: number;
  placeholder?: string;
  precision?: number;
  disabled?: boolean;
  isDistributionType?: boolean;
  filedKey?: string;
  autoText?: string;
  primaryId?: string | null;
  handleFormValuesChange?: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<void>;
}

export const PriceInput: React.FC<PriceInputProps> = ({
  costVisibleControl,
  value,
  onChange,
  placeholder = '请输入',
  precision = 2,
  disabled = false,
  isDistributionType = false,
  handleFormValuesChange,
  filedKey = 'price',
  autoText = '自动计算',
  primaryId,
}) => {
  const { hasAuth: hasViewFixedCostAuth } = useAuthProps({
    authId: authIdsMap.combinationGoods.viewFixedCost, // 组合商品查看固定成本价权限ID
  });

  const { costVisible, setSharedRevealWhileEditing } = useCostAuthContext();

  const priceTypeOptions = useMemo(
    () => [
      { label: autoText, value: PriceType.AUTO },
      { label: '手动录入', value: PriceType.MANUAL },
    ],
    [autoText],
  );

  const [internalValue, setInternalValue] = useState<PriceInputValue>({
    priceType: isDistributionType ? PriceType.MANUAL : PriceType.AUTO,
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
      const newValue: PriceInputValue = {
        priceType: newPriceType,
        value: internalValue.value,
      };
      setInternalValue(newValue);
      onChange?.(newValue);

      // 固定成本价自动计算明细，重置成本权限查为不可见状态
      if (newPriceType === PriceType.AUTO && filedKey === 'referenceCost') {
        setSharedRevealWhileEditing('referenceCost', false);
      }

      await handleFormValuesChange?.({
        [filedKey]: newValue as unknown as Partial<CombinationGoodsFormData>,
      });
    },
    [
      internalValue.value,
      onChange,
      filedKey,
      handleFormValuesChange,
      setSharedRevealWhileEditing,
    ],
  );

  const handleValueChange = useCallback(
    (newValue: number) => {
      const updatedValue: PriceInputValue = {
        ...internalValue,
        value: newValue,
      };

      setInternalValue(updatedValue);
      onChange?.(updatedValue);
    },
    [internalValue, onChange],
  );

  const isInputDisabled =
    disabled || internalValue.priceType === PriceType.AUTO;
  const displayValue = internalValue.value;

  const priceHistoryView = useMemo(() => {
    return (
      filedKey === 'referenceCost' &&
      primaryId &&
      hasViewFixedCostAuth && // 查看固定成本价权限
      costVisible // 全局的成本查看权限
    );
  }, [costVisible, filedKey, hasViewFixedCostAuth, primaryId]);

  const inputNumberComponentProps = useMemo<InputNumberProps>(
    () => ({
      ...(filedKey === 'referenceCost'
        ? inputNumberProps.unitPrice
        : inputNumberProps.price),
      value: displayValue,
      onChange: handleValueChange,
      placeholder: placeholder,
      max: maxInputPrice,
      min: 0,
      disabled: isInputDisabled,
      style: { flex: 1, borderRadius: 'none' },
    }),
    [displayValue, handleValueChange, isInputDisabled, placeholder, filedKey],
  );

  return (
    <Flex vertical>
      <Space.Compact>
        {!isDistributionType ? (
          <Select
            value={internalValue.priceType}
            onChange={handlePriceTypeChange}
            options={priceTypeOptions}
            style={{
              width: filedKey === 'price' ? 90 : 115,
              borderRadius: 'none',
            }}
            disabled={disabled || isDistributionType}
          />
        ) : null}
        {costVisibleControl ? (
          <InputNumberWithAuth
            rowKey={filedKey}
            {...inputNumberComponentProps}
          />
        ) : (
          <InputNumber {...inputNumberComponentProps} />
        )}
      </Space.Compact>
      {priceHistoryView ? (
        <Flex justify="start" className="w-full">
          <OperationLogModal
            modalTitle="固定成本价修改记录"
            triggerText="查看历史记录"
            searchSource={SystemLogType.ERP}
            operateModule={routerMap.combinationGoods.name}
            id={`3-${primaryId}`}
            tableId="1758766798823"
          />
        </Flex>
      ) : null}
    </Flex>
  );
};
