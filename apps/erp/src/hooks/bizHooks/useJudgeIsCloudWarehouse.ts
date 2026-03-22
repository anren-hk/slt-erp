import { useState, useCallback } from 'react';
import { useMutation } from '@slt/net-query';
import { basicWarehouseIsQimenOwnerWarehouse } from '@slt/services';

//判断是不是云仓hook
export const useJudgeIsCloudWarehouse = () => {
  const [isCloudWarehouse, setIsCloudWarehouse] = useState(false);
  const { mutate: getIsCloudWarehouse } = useMutation(
    basicWarehouseIsQimenOwnerWarehouse,
  );
  //根据仓库id获取是不是云仓
  const getWarehouseIsCloud = useCallback(
    async (id: string) => {
      if (!id) {
        return;
      }

      const res = await getIsCloudWarehouse({ id });
      if (res.success) {
        setIsCloudWarehouse(Boolean(res.data));
      }
    },
    [getIsCloudWarehouse],
  );

  return {
    getWarehouseIsCloud,
    isCloudWarehouse,
  };
};
