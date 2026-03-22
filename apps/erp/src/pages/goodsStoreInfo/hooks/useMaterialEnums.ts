import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import { basicDistributionFindEnums } from '@slt/services';
import { useMemo } from 'react';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useMaterialEnums = () => {
  const { data } = useQuery(basicDistributionFindEnums());
  const { costVisible } = useCostAuthContext();

  const newPriceTypes = useMemo(() => {
    const priceTypes = data?.priceTypes || [];
    const fixedValueIndex = priceTypes.findIndex(
      (item) => item.value === CalculatePriceInputBasicPrice.固定值,
    );
    const newValues = [...priceTypes];
    newValues.splice(fixedValueIndex, 1);
    if (fixedValueIndex !== -1) {
      newValues.push(priceTypes[fixedValueIndex]);
    }

    if (!costVisible) {
      // 如果没有成本查看权限，则去掉成本价
      return newValues.filter(
        (item) => item.value !== CalculatePriceInputBasicPrice.成本价,
      );
    }
    return newValues;
  }, [costVisible, data?.priceTypes]);

  return {
    status: data?.status || [],
    supplierStatus: data?.supplierStatus || [],
    sources: data?.sources || [],
    priceTypes: newPriceTypes,
    operator: data?.operator || [],
  };
};
