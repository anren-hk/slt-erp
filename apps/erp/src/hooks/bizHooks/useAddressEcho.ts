import { getAddressDetail } from '@slt/services';
import { useCallback } from 'react';

export type Props = {
  /** @default false */
  labelInValue?: boolean;
};

/**地址回显 */
export const useAddressEcho = (props?: Props) => {
  const { labelInValue = false } = props || {};

  const queryAddressIds = useCallback(
    async (lastNodeId: string, removeTopNode = true) => {
      if (lastNodeId) {
        const params = {
          nodeId: lastNodeId,
          removeTopNode,
        };
        const res = await getAddressDetail(params);
        if (res.data) {
          const { cascadeNodeList } = res.data;
          return labelInValue
            ? cascadeNodeList
            : cascadeNodeList?.map((item) => item.value);
        }
      }
    },
    [labelInValue],
  );

  return {
    queryAddressIds,
  };
};
