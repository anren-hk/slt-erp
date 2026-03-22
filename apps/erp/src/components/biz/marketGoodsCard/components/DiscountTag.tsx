import { Tag } from '@slt/base-ui';
import { useMemo } from 'react';

const PERCENT_BASE = 100;
const PERCENT_DIGITS = 0;

/**
 * 选品市场商品卡片折扣标签
 */
export const DiscountTag = (props: {
  minDistributionPrice?: string;
  pricingPrice?: string;
}) => {
  const { minDistributionPrice = '0', pricingPrice = '0' } = props;

  const discountLabel = useMemo(() => {
    const canCalculate =
      typeof +minDistributionPrice === 'number' &&
      typeof +pricingPrice === 'number' &&
      Number.isFinite(+minDistributionPrice) &&
      Number.isFinite(+pricingPrice) &&
      +pricingPrice > 0 &&
      +minDistributionPrice > 0;

    if (!canCalculate) {
      return '-';
    }

    const discount = (+minDistributionPrice / +pricingPrice) * PERCENT_BASE;
    return `${discount.toFixed(PERCENT_DIGITS)}%`;
  }, [minDistributionPrice, pricingPrice]);

  return <Tag color="#87d068">折扣{discountLabel}</Tag>;
};
