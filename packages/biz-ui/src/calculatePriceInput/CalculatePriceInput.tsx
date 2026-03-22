import { Condition, Flex, InputNumber, Select, Typography } from '@slt/base-ui';
import { AMOUNT_DECIMALS, maxInputPrice } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CalculatePrice, CalculatePriceInputProps } from './types';
import {
  CalculatePriceInputBasicPrice,
  CalculatePriceInputBasicPriceOptions,
  CalculatePriceInputOperator,
  CalculatePriceInputOperatorOptions,
} from './types';

export const CalculatePriceInput = (props: CalculatePriceInputProps) => {
  const {
    priceTypeOptions,
    calculateOptions,
    value,
    basicPriceSelectProps,
    defaultBasicPrice,
    // 默认的固定值，可以自己定义固定值的数值，没有固定值就写-1
    customFixedBasicPrice = CalculatePriceInputBasicPrice.固定值,
    inputPricePrecision = AMOUNT_DECIMALS,
    onChange,
  } = props;

  const [basicPrice, setBasicPrice] =
    useState<CalculatePrice['basicPrice']>(defaultBasicPrice);

  const [percentage, setPercentage] =
    useState<CalculatePrice['percentage']>(100);

  const [fixedValue, setFixedValue] =
    useState<CalculatePrice['fixedValue']>(null);

  const [operator, setOperator] = useState<CalculatePrice['operator']>(
    CalculatePriceInputOperator['+'],
  );

  const isCustom = useMemo(() => {
    return basicPrice === customFixedBasicPrice;
  }, [basicPrice, customFixedBasicPrice]);

  useEffect(() => {
    if (value) {
      setBasicPrice(value.basicPrice);
      setPercentage(value.percentage);
      setFixedValue(value.fixedValue);
      setOperator(value.operator);
    }
  }, [value]);

  const onBasicPriceChange = useCallback(
    (value: CalculatePriceInputBasicPrice) => {
      setBasicPrice(value);

      onChange?.({
        basicPrice: value,
        percentage,
        fixedValue,
        operator,
      });
    },
    [percentage, fixedValue, operator, onChange],
  );

  const onPercentageChange = useCallback(
    (value: number | null) => {
      const newValue = value ?? 0;
      setPercentage(newValue);
      onChange?.({
        basicPrice,
        percentage: newValue,
        fixedValue,
        operator,
      });
    },
    [basicPrice, fixedValue, onChange, operator],
  );

  const onFixedValueChange = useCallback(
    (value: number | null) => {
      const newValue = value;
      setFixedValue(newValue);
      onChange?.({
        basicPrice,
        percentage,
        fixedValue: newValue,
        operator,
      });
    },
    [basicPrice, onChange, operator, percentage],
  );

  const onOperatorChange = useCallback(
    (value: CalculatePriceInputOperator) => {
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
    <Flex align="center" gap="small" className={styles.container}>
      <Select
        placeholder="请选择"
        className={styles.basicPriceSelect}
        fieldNames={{ label: 'label' }}
        options={priceTypeOptions ?? CalculatePriceInputBasicPriceOptions}
        value={basicPrice}
        onChange={onBasicPriceChange}
        style={{ width: 120 }}
        {...basicPriceSelectProps}
      />
      <Condition visible={!isCustom}>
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
          style={{ width: 100 }}
        />
        <Select
          className={styles.operator}
          fieldNames={{ label: 'label' }}
          options={calculateOptions ?? CalculatePriceInputOperatorOptions}
          value={operator}
          onChange={onOperatorChange}
          disabled={isCustom}
          style={{ width: 60 }}
        />
        <InputNumber
          className={styles.fixedValue}
          prefix="￥"
          value={fixedValue}
          onChange={onFixedValueChange}
          min={0}
          max={maxInputPrice}
          precision={inputPricePrecision}
          style={{ width: 120 }}
        />
      </Condition>
      <Condition visible={isCustom}>
        <InputNumber
          className={styles.fixedValue}
          prefix="￥"
          value={fixedValue}
          onChange={onFixedValueChange}
          min={0}
          max={maxInputPrice}
          precision={inputPricePrecision}
          style={{ width: 313, minWidth: 313 }}
        />
      </Condition>
    </Flex>
  );
};

const useStyle = createStyles(({ css }) => ({
  container: css`
    width: 100%;
  `,
  basicPriceSelect: {
    minWidth: 120,
  },
  percentage: {
    minWidth: 100,
  },
  operator: {
    minWidth: 60,
  },
  fixedValue: {
    minWidth: 120,
  },
}));
