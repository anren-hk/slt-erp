import { getDownloadRules } from '@/pages/storeGoods/utils';
import { defaultDateFormat } from '@slt/base-utils';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicItemGetProcessing,
  basicItemSelectInput,
  basicUpdateDistributionSync,
  type BasicItemDownloadParams,
} from '@slt/services';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';

export const useRefreshStoreGoodsSync = (refreshStore: () => void) => {
  const [loading, setLoading] = useState(false);

  const isPolling = useRef(false);

  const { mutate: download } = useMutation(basicItemSelectInput());

  const { mutate: updateDistributionSync } = useMutation(
    basicUpdateDistributionSync,
  );

  useEffect(() => {
    return () => {
      isPolling.current = false;
      setLoading(false);
    };
  }, []);

  const requestDownloadResult = async (processKey: string, shopId: string) => {
    const data = await net.fetch(basicItemGetProcessing({ processKey }));

    if (data.data) {
      const { currentPercent, total, failNum } = data.data;

      const currentTotal = currentPercent + (failNum || 0);

      if (currentTotal === total) {
        isPolling.current = false;
        setLoading(false);
        const { success, data } = await updateDistributionSync({
          id: shopId,
          platformDistributionItemSyncTime: dayjs().format(
            defaultDateFormat.time,
          ),
        });

        if (success && data) {
          refreshStore();
        }
      } else if (isPolling.current) {
        setTimeout(() => {
          requestDownloadResult(processKey, shopId);
        }, 500);
      }
    } else {
      isPolling.current = false;
      setLoading(false);
    }
  };

  const refresh = async (
    shopId: string,
    platformType: number,
    platformDistributionItemSyncTime?: string,
  ) => {
    setLoading(true);

    let downTimeStart = dayjs()
      .subtract(6, 'd')
      .startOf('d')
      .format(defaultDateFormat.time);

    const rule = getDownloadRules(platformType);

    if (rule.limitDays) {
      if (platformDistributionItemSyncTime) {
        // 存在上一次同步时间，取limitStart 和 lastSyncItemTime距当前日期的最小值
        const days =
          dayjs(platformDistributionItemSyncTime).diff(dayjs(), 'd') + 1;

        downTimeStart = dayjs()
          .subtract(Math.min(rule.limitDays - 1, days - 1), 'd')
          .startOf('d')
          .format(defaultDateFormat.time);
      } else {
        // 不存在上一次同步时间，取默认最近一周和limitDays的最小值
        downTimeStart = dayjs()
          .subtract(Math.min(6, rule.limitDays - 1), 'd')
          .startOf('d')
          .format(defaultDateFormat.time);
      }
    } else {
      if (platformDistributionItemSyncTime) {
        // 非需要特殊处理平台且存在上次同步时间，则从上次同步时间开始
        downTimeStart = platformDistributionItemSyncTime;
      }
    }

    const params: BasicItemDownloadParams = {
      shopId,
      generateLocalItem: 0,
      downItemType: 1,
      downTimeStart,
      downTimeEnd: dayjs().endOf('d').format(defaultDateFormat.time),
    };

    const { success, data: resData } = await download(params);

    if (success && resData) {
      // 请求下载结果
      isPolling.current = true;
      requestDownloadResult(resData, shopId);
      return;
    }

    setLoading(false);
  };

  return {
    loading,
    refresh,
  };
};
