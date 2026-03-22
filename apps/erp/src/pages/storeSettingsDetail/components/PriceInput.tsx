import type { SelectProps } from '@slt/base-ui';
import { CalculatePriceInput, type CalculatePrice } from '@slt/biz-ui';
import { useMemo } from 'react';

type PriceInputType = {
  priceType: number;
  priceProportion?: number;
  priceExtraType?: number;
  priceExtraValue?: number;
};

interface Props {
  options: {
    label: string;
    value: number;
  }[];
  basicPriceSelectProps?: SelectProps;
  value?: PriceInputType;
  onChange?: (value: PriceInputType) => void;
}

export const PriceInput = (props: Props) => {
  const { options, value, onChange, basicPriceSelectProps } = props;

  const calculatePriceValue = useMemo(() => {
    return {
      basicPrice: value?.priceType,
      percentage: value?.priceProportion,
      operator: value?.priceExtraType,
      fixedValue: value?.priceExtraValue ?? null,
    };
  }, [value]);

  const handleChange = (value: CalculatePrice) => {
    onChange?.({
      priceType: value.basicPrice,
      priceProportion: value.percentage,
      priceExtraType: value.operator,
      priceExtraValue: value.fixedValue ?? undefined,
    });
  };

  return (
    <CalculatePriceInput
      customFixedBasicPrice={-99}
      value={calculatePriceValue as CalculatePrice}
      priceTypeOptions={options}
      basicPriceSelectProps={basicPriceSelectProps}
      calculateOptions={[
        {
          label: '+',
          value: 1,
        },
        {
          label: '-',
          value: 2,
        },
      ]}
      onChange={handleChange}
    />
  );
};
