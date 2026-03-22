import type { RegionTreeOption } from '@slt/biz-ui';
import { addressLevel } from './orderManagement/constants';

/**格式化省、市、区查询项传参*/
export const formatAddressQueryParams = (
  addressType: string,
  addressValue: RegionTreeOption[][],
) => {
  const level = addressLevel[addressType as keyof typeof addressLevel] || 1;
  const result = addressValue?.map((item) => {
    const { label } = item?.[level - 1] || {};
    return label;
  });

  return result;
};
