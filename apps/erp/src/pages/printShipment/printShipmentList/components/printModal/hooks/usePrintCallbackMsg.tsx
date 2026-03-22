import { useCallback, useRef } from 'react';
import { PrintToolCodeEnum } from '@/constants/print';
import { parseJSON } from '@slt/base-utils';
import { msgError } from '@slt/base-ui';
import type { PrintCallbackMsgDTO } from '../types';

/**打印组件回调信息
 * 抛出错误信息提示
 */
export const usePrintCallbackMsg = () => {
  const printNotifyRef = useRef(true);

  const onNotify = useCallback((msg?: string) => {
    /**仅提示第一次报错信息 */
    if (printNotifyRef.current && msg) {
      printNotifyRef.current = false;
      msgError(msg);
    }
  }, []);

  const handlePrintCallbackMsg = useCallback(
    (type: PrintToolCodeEnum, value: string) => {
      if (value) {
        const obj = parseJSON<PrintCallbackMsgDTO>(value, 'object') || {};
        if (
          [
            PrintToolCodeEnum.CN,
            PrintToolCodeEnum.XHS,
            PrintToolCodeEnum.KS,
          ].includes(type) &&
          obj?.status === 'failed'
        ) {
          onNotify(obj?.msg);
        } else if (
          [PrintToolCodeEnum.DY, PrintToolCodeEnum.PDD].includes(type)
        ) {
          const { status, taskStatus, printStatus = [] } = obj;
          //抖音-status、拼多多-taskStatus
          if (
            (status === 'failed' || taskStatus === 'failed') &&
            printStatus?.length
          ) {
            const { msg, detail } = printStatus?.[0] || {};
            onNotify(msg || detail);
          }
        } else if (type === PrintToolCodeEnum.WXSTORE) {
          const { success, failureReason } = obj?.results?.[0] || {};
          if (!success && failureReason) {
            onNotify(failureReason);
          }
        } else if (type === PrintToolCodeEnum.JDWJ) {
          const { success, message } = obj;
          if (success === 'false' && message) {
            onNotify(message);
          }
        }
      }
    },
    [onNotify],
  );

  return { printNotifyRef, handlePrintCallbackMsg };
};
