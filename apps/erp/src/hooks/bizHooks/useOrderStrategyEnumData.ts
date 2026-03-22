import { useActions } from '@/store/system';
import { useQuery } from '@slt/net-query';
import { omsOrderStrategyEnumParameter } from '@slt/services';
import { useEffect } from 'react';

export const useOrderStrategyEnumData = () => {
  const { setOrderStrategyEnumData } = useActions();
  const { data } = useQuery(omsOrderStrategyEnumParameter());

  useEffect(() => {
    if (data) {
      setOrderStrategyEnumData(data);
    }
  }, [data, setOrderStrategyEnumData]);
};
