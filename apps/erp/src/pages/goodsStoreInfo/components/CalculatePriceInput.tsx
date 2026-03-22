import {
  Flex,
  InputNumber,
  Select,
  Typography,
  type SelectProps,
} from '@slt/base-ui';
import { maxInputPrice } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

type CalculatePrice = {
  basicPrice?: number;
  operator?: number;
  percentage?: number;
  fixedValue?: number;
};

interface Props {
  priceTypes: Array<{ value: number; label: string }>;
  operatorList: Array<{ value: number; label: string }>;
  basicPriceSelectProps?: SelectProps;
  value?: CalculatePrice;
  onChange?: (value: CalculatePrice) => void;
}

export const CalculatePriceInput = (props: Props) => {
  const { value, onChange, priceTypes, operatorList, basicPriceSelectProps } =
    props;

  const [basicPrice, setBasicPrice] = useState<number | undefined>(
    value?.basicPrice,
  );

  const [percentage, setPercentage] = useState<number | undefined>(
    value?.percentage,
  );

  const [fixedValue, setFixedValue] = useState<number | undefined>(
    value?.fixedValue,
  );

  const [operator, setOperator] = useState<number | undefined>(value?.operator);

  const isCustom = useMemo(() => {
    return basicPrice === 5;
  }, [basicPrice]);

  const onBasicPriceChange = useCallback(
    (value: number) => {
      setBasicPrice(value);
      if (value === 5) {
        onChange?.({
          basicPrice: value,
          percentage: undefined,
          fixedValue,
          operator: undefined,
        });
      } else {
        onChange?.({
          basicPrice: value,
          percentage,
          fixedValue,
          operator,
        });
      }
    },
    [percentage, fixedValue, operator, onChange],
  );

  const onPercentageChange = useCallback(
    (value: string | number | null) => {
      const newValue = value ?? 0;
      setPercentage(Number(newValue));
      onChange?.({
        basicPrice,
        percentage: Number(newValue),
        fixedValue,
        operator,
      });
    },
    [basicPrice, fixedValue, onChange, operator],
  );

  const onFixedValueChange = useCallback(
    (value: string | number | null) => {
      const newValue = value ?? 0;
      setFixedValue(Number(newValue));
      onChange?.({
        basicPrice,
        percentage,
        fixedValue: Number(newValue),
        operator,
      });
    },
    [basicPrice, onChange, operator, percentage],
  );

  const onOperatorChange = useCallback(
    (value: number) => {
      setOperator(value);
      onChange?.({
        basicPrice,
        percentage,
        fixedValue,
        operator: value,
      });
    },
    [basicPrice, fixedValue, onChange, percentage],
  );

  const { styles } = useStyle();

  return (
    <Flex align="center" gap="small">
      <Select
        placeholder="请选择"
        className={styles.basicPriceSelect}
        options={priceTypes}
        {...basicPriceSelectProps}
        value={basicPrice}
        onChange={onBasicPriceChange}
      />
      {!isCustom ? (
        <>
          <Typography.Text>X</Typography.Text>
          <InputNumber
            className={styles.percentage}
            suffix="%"
            value={percentage}
            onChange={onPercentageChange}
            disabled={isCustom}
            min={1}
            max={9999}
            precision={0}
          />
          <Select
            className={styles.operator}
            options={operatorList}
            value={operator}
            onChange={onOperatorChange}
            disabled={isCustom}
          />
          <InputNumber
            className={styles.fixedValue}
            prefix="￥"
            value={fixedValue}
            onChange={onFixedValueChange}
            precision={2}
            max={maxInputPrice}
            min={0}
          />
        </>
      ) : (
        <InputNumber
          className={twMerge(styles.fixedValue, '!max-w-[296px]')}
          prefix="￥"
          value={fixedValue}
          onChange={onFixedValueChange}
          precision={2}
          max={maxInputPrice}
          min={0}
        />
      )}
    </Flex>
  );
};

const useStyle = createStyles(() => ({
  basicPriceSelect: {
    maxWidth: 120,
  },
  percentage: {
    maxWidth: 85,
  },
  operator: {
    maxWidth: 80,
    fontSize: 14,
  },
  fixedValue: {
    flex: 1,
    maxWidth: 100,
  },
}));
