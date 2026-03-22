import { useEffect } from 'react';
import { useQuery } from '@slt/net-query';
import { useActions } from '@/store/system';
import { omsBusinessConfigGet } from '@slt/services';

/**订单处理-页面布局配置信息 */
export const useOrderLayoutInfo = () => {
  const { setOrderLayoutInfo } = useActions();
  const { data } = useQuery(
    omsBusinessConfigGet({
      group: 1,
    }),
  );

  useEffect(() => {
    if (data) {
      const { saleOrderDisplayType = 1, saleOrderGoodsDisplayType = 1 } = data;
      setOrderLayoutInfo({
        saleOrderDisplayType,
        saleOrderGoodsDisplayType,
      });
    }
  }, [data, setOrderLayoutInfo]);
};
