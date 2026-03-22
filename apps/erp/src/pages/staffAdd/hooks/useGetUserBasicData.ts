import { useQuery } from '@slt/net-query';
import { iacDepartmentErpAddUserAllBasicData } from '@slt/services';
import { useMemo } from 'react';

export const useGetUserBasicData = (showBasicDataBindUI: boolean) => {
  const { data, reload } = useQuery(iacDepartmentErpAddUserAllBasicData(), {
    queryOptions: {
      enabled: showBasicDataBindUI,
    },
  });

  const basicData = useMemo(
    () => ({
      shopList: (data?.shopList ?? []).map((shop) => ({
        label: shop.dataName,
        value: shop.dataId,
      })),
      warehouseList: (data?.warehouseList ?? []).map((warehouse) => ({
        label: warehouse.dataName,
        value: warehouse.dataId,
      })),
      distributorList: (data?.distributorList ?? []).map((distributor) => ({
        label: distributor.dataName,
        value: distributor.dataId,
      })),
      supplierList: (data?.supplierList ?? []).map((supplier) => ({
        label: supplier.dataName,
        value: supplier.dataId,
      })),
    }),
    [data],
  );

  return { basicData, reloadBasicData: reload };
};
