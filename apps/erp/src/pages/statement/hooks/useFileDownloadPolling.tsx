import type { NetQueryDataType } from '@slt/net-query';
import type { DownloadStatusVO } from '@slt/services';
import { useState, useEffect, useRef } from 'react';
import { StatementDownloadStatus } from '../types';

type UseFileDownloadPollingOptions = {
  /** 请求方法 */
  requestMethod: (
    taskId: string,
  ) => Promise<NetQueryDataType<DownloadStatusVO>>;
};

const MAX_INTERVAL = 5000; // 最大轮询时间（毫秒）
const MIN_DISPLAY_TIME = 1000; // 最小显示时间（毫秒）

function useFileDownloadPolling(options: UseFileDownloadPollingOptions) {
  const { requestMethod } = options;
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef(0); // 初始轮询时间（毫秒）
  const timerIdRef = useRef<number | null>(null);
  const overlayTimerRef = useRef(0);

  /** 轮询函数 */
  const pollForDownloadUrl = async (
    taskId: string,
    resolve: (url: string) => void,
    reject: (error: unknown) => void,
  ) => {
    try {
      const { data, success } = await requestMethod(taskId);
      if (!success) {
        reject(null);
        stopPolling();
        return;
      }

      const { fileUrl, status } = data || {};

      if (fileUrl && status === StatementDownloadStatus.COMPLETED) {
        resolve(fileUrl);
        stopPolling();
        return;
      }
    } catch (error) {
      reject(null);
      stopPolling();
      return;
    }

    const displayTime = Date.now() - overlayTimerRef.current;
    if (displayTime > MIN_DISPLAY_TIME) {
      setIsPolling(true);
    }

    // 递增轮询时间，但不超过最大值
    intervalRef.current = Math.min(intervalRef.current + 1000, MAX_INTERVAL);

    timerIdRef.current = setTimeout(
      () => pollForDownloadUrl(taskId, resolve, reject),
      intervalRef.current,
    );
  };

  /** 开始轮询 */
  const startPolling = (taskId: string) => {
    if (isPolling) {
      // 如果已经在轮询，则不做任何操作
      return Promise.reject(null);
    }

    // 重置轮询时间
    intervalRef.current = 1000;
    // 记录遮罩层显示开始时间
    overlayTimerRef.current = Date.now();
    return new Promise((resolve, reject) => {
      pollForDownloadUrl(taskId, resolve, reject);
    }) as Promise<string | null>;
  };

  /** 停止轮询 */
  const stopPolling = () => {
    if (timerIdRef.current) {
      clearTimeout(timerIdRef.current);
      timerIdRef.current = null;
    }

    setIsPolling(false);
  };

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  return {
    /** 是否在轮询 */
    isPolling,
    /** 开始轮询 */
    startPolling,
    /** 停止轮询 */
    stopPolling,
  };
}

export default useFileDownloadPolling;
