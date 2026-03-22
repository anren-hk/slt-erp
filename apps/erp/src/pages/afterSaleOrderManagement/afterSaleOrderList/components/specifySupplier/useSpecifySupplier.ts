import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderGroupBySku,
  omsSaleOrderPointMerchant,
  type SaleOrderGoodsDetailVO,
} from '@slt/services';
import { useCallback, useState } from 'react';
import { useOrderContext } from '../../context/PageContext';

export const useSpecifySupplier = () => {
  const { mutate: specifySupplierRequest, isMutating } = useMutation(
    omsSaleOrderPointMerchant,
  );
  const { mutate: querySaleOrderGroupBySku } = useMutation(
    omsSaleOrderGroupBySku,
  );

  const [selectedOrdersIds, setSelectedOrdersIds] = useState<string[]>([]);
  const [merchantDetails, setMerchantDetails] = useState<
    SaleOrderGoodsDetailVO[]
  >([]);

  const { getCheckedRows, onReload } = useOrderContext();

  const getSaleOrderGroupBySku = useCallback(
    async (saleOrderIds?: string[]) => {
      if (saleOrderIds?.length) {
        const res = await querySaleOrderGroupBySku({
          saleOrderIds,
        });
        if (res.success && res.data) {
          setMerchantDetails(res.data);
        }
      }
    },
    [querySaleOrderGroupBySku],
  );

  const handleBeforeTrigger = async () => {
    const orders = getCheckedRows()?.selectedRows ?? [];
    if (orders.length > 0) {
      const saleOrderIds = orders?.map((item) => item.id) as string[];
      setSelectedOrdersIds(saleOrderIds);
      getSaleOrderGroupBySku(saleOrderIds);
      return true;
    }
    return false;
  };

  return {
    specifySupplierRequest,
    loading: isMutating,
    selectedOrdersIds,
    merchantDetails,
    onReload,
    handleBeforeTrigger,
  };
};
