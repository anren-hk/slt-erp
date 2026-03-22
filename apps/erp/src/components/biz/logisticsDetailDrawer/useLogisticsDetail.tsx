import { useCallback, useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderLogisticsTraceList,
  type SaleOrderLogisticsTraceListDTO,
} from '@slt/services';

export type LogisticsDetailProps = {
  /**订单id */
  saleOrderId?: string;
  /**物流单号 */
  logisticsNo?: string;
};

export const useLogisticsDetail = (props: LogisticsDetailProps) => {
  const { saleOrderId, logisticsNo } = props;
  const [activeKey, setActiveKey] = useState<string>();
  const [logisticsTraceList, setLogisticsTraceList] = useState<
    SaleOrderLogisticsTraceListDTO[]
  >([]);

  const { mutate: queryLogisticsTraceList, isMutating: isLoading } =
    useMutation(omsSaleOrderLogisticsTraceList);

  const getLogisticsTraceList = useCallback(
    async (saleOrderId: string) => {
      const res = await queryLogisticsTraceList({ saleOrderId });
      if (res.success && res.data?.length) {
        const newList = res.data.map((item, idx) => {
          const { traceState } = item?.packageTracks?.[0] || {};
          return {
            ...item,
            key: uuidv4(),
            label: `包裹${idx + 1}`,
            traceState, //包裹最新状态
          };
        });
        setLogisticsTraceList(newList);
        setActiveKey(newList[0]?.key);
      }
    },
    [queryLogisticsTraceList],
  );

  useEffect(() => {
    void (saleOrderId && getLogisticsTraceList(saleOrderId));
  }, [getLogisticsTraceList, saleOrderId]);

  const onTabsChange = useCallback((key: string) => {
    setActiveKey(key);
  }, []);

  const { currentLogisticsTrace, logisticsTraceSteps } = useMemo(() => {
    const currentLogisticsTrace = logisticsTraceList?.find(
      (item) => item.key === activeKey,
    );

    const logisticsTraceSteps = currentLogisticsTrace?.packageTracks?.map(
      (item) => {
        return {
          title: item?.traceTime,
          description: item?.traceContent,
        };
      },
    );

    return { currentLogisticsTrace, logisticsTraceSteps };
  }, [activeKey, logisticsTraceList]);

  const handleLinkQuery = useCallback(() => {
    const newLogisticsNo = currentLogisticsTrace?.logisticsNo || logisticsNo;
    if (newLogisticsNo) {
      window.open(`https://www.baidu.com/s?wd=${newLogisticsNo}`);
    }
  }, [currentLogisticsTrace?.logisticsNo, logisticsNo]);

  return {
    ...props,
    activeKey,
    isLoading,
    logisticsTraceList,
    currentLogisticsTrace,
    logisticsTraceSteps,
    onTabsChange,
    handleLinkQuery,
  };
};
