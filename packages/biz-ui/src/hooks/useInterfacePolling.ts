import { useCallback, useEffect, useRef } from 'react';
import { isNil } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import type { CommonRecord } from '@slt/base-utils';
import type { NetQueryDataType } from '@slt/net-query';

const DefaultDelay = 1000;

type Props<T, K> = {
  /**轮询延迟
   * @default 1000ms
   */
  delay?: number;
  /**最大轮询次数 */
  maxLoop?: number;
  request: (params: T) => Promise<NetQueryDataType<K>>;
};

/**接口轮询*/
export const useInterfacePolling = <
  T extends CommonRecord | string | number,
  K extends CommonRecord,
>(
  props: Props<T, K>,
) => {
  const { delay = DefaultDelay, maxLoop, request } = props;
  const timerRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const loopNumRef = useRef<Map<string, number>>(new Map());

  const stopPolling = useCallback((uid?: string) => {
    if (uid) {
      /**清除指定定时器 */
      if (timerRef.current.has(uid)) {
        const timerId = timerRef.current.get(uid);
        timerId && clearInterval(timerId);
        timerRef.current.delete(uid);
        loopNumRef.current.delete(uid);
      }
    } else {
      /**清除所有定时器 */
      for (const [key, timerId] of timerRef.current) {
        timerId && clearInterval(timerId);
      }

      timerRef.current.clear();
      loopNumRef.current.clear();
    }
  }, []);

  const startPolling = useCallback(
    (params: T, callback: (params: K, uid: string) => void) => {
      if (!isNil(request)) {
        const uid = uuidv4();
        timerRef.current.set(
          uid,
          setInterval(async () => {
            /**累计轮询次数 */
            const num = (loopNumRef.current.get(uid) || 0) + 1;
            loopNumRef.current.set(uid, num);

            const res = await request(params);
            if (res.success && res?.data) {
              callback?.(res?.data, uid);
            }
            /**接口异常或超过最大轮询次数，停止轮询 */
            if (!res.success || (!isNil(maxLoop) && num >= maxLoop)) {
              stopPolling(uid);
            }
          }, delay),
        );
      }
    },
    [delay, maxLoop, request, stopPolling],
  );

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  return {
    startPolling,
    stopPolling,
  };
};
