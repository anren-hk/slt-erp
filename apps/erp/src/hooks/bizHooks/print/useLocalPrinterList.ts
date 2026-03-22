import { useCallback, useEffect, useState, useRef } from 'react';
import { parseJSON } from '@slt/base-utils';
import { BasicWebSocket } from '@/utils/basicWebSocket';
import { PrintToolCodeEnum, webSocketUrlCN } from '@/constants/print';
import { useCheckOpenPrintAssistant } from './useCheckStartPrintAssistant';

const queryLocalPrintersParams = JSON.stringify({
  cmd: 'getPrinters',
  requestID: '123456789',
  version: '1.0',
});

export type Printers = {
  /**本地打印机名称  */
  key: string;
  /**本地打印机名称  */
  value: string;
};

/**使用菜鸟打印组件获取本地打印机列表 */
export const useLocalPrinterList = () => {
  const [printerList, setPrinterList] = useState<Printers[]>([]);
  const webSocketInstance: React.MutableRefObject<BasicWebSocket | null> =
    useRef(null);

  const getLocalPrinters = useCallback((data: string) => {
    if (data) {
      try {
        const { printers = [] } = parseJSON<{ printers: { name: string }[] }>(
          data,
          'object',
        );
        if (printers?.length) {
          const list = printers.map((item) => {
            return {
              key: item.name,
              value: item.name,
            };
          });
          setPrinterList(list);
        }
      } catch (error) {
        //
      }
    }
  }, []);

  const initWebSocket = useCallback(() => {
    if (!webSocketInstance.current) {
      const params = {
        api: webSocketUrlCN,
        initSendData: queryLocalPrintersParams,
        onMessageCallback: getLocalPrinters,
      };
      webSocketInstance.current = new BasicWebSocket(params);
    }
  }, [getLocalPrinters]);

  const { checkOpenPrintAssistant } = useCheckOpenPrintAssistant({
    afterReCheck: initWebSocket,
  });

  const handleInit = useCallback(async () => {
    /**使用菜鸟打印组件获取本地打印机列表 */
    const res = await checkOpenPrintAssistant([PrintToolCodeEnum.CN]);
    res && initWebSocket();
  }, [checkOpenPrintAssistant, initWebSocket]);

  const onRefreshPrinter = useCallback(() => {
    if (webSocketInstance.current) {
      webSocketInstance.current?.onSendMessage(queryLocalPrintersParams);
    }
  }, []);

  useEffect(() => {
    void handleInit();
  }, [handleInit]);

  return {
    printerList,
    onRefreshPrinter,
  };
};
