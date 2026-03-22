import { useCallback, useRef, useState } from 'react';
import { Alert, Button, Flex, Modal, msgWarn, Space } from '@slt/base-ui';
import type { PrintToolCodeEnum } from '@/constants/print';
import { printToolInfo } from '@/constants/print';
import { BasicWebSocket } from '@/utils/basicWebSocket';

type PrintToolStatus = {
  /**平台名称 */
  name: string;
  /**打印组件启动状态 */
  openStatus: boolean;
  /**打印组件下载地址 */
  downloadUrl: string;
};

type Props = {
  /**检测到已启动打印组件后回调 */
  afterReCheck?: () => void;
};

/**校验是否启动打印助手组件 */
export const useCheckOpenPrintAssistant = (props?: Props) => {
  const { afterReCheck } = props || {};
  const [loading, setLoading] = useState(false);
  const modalContextRef = useRef<ReturnType<typeof Modal.confirm> | null>(null);

  /**检测是否启动打印助手 */
  const handleCheck = useCallback((printTools: PrintToolCodeEnum[]) => {
    return Promise.all(
      printTools?.map((item) => {
        if (printToolInfo[item]) {
          const { name, downloadUrl, webSocketUrl } = printToolInfo[item];
          return new Promise<PrintToolStatus>((resolve) => {
            const params = {
              api: webSocketUrl,
              initSendData: JSON.stringify({
                cmd: 'getAgentInfo',
                requestID: '12345678901',
                version: '1.0',
              }),
              onConnectCallback: (value: boolean) => {
                resolve({
                  openStatus: value,
                  name,
                  downloadUrl,
                });
              },
            };
            new BasicWebSocket(params);
          });
        } else {
          return Promise.resolve({
            openStatus: false,
            name: '',
            downloadUrl: '',
          });
        }
      }) || [],
    );
  }, []);

  /**重新检测 */
  const handleReCheck = useCallback(
    async (printTools: PrintToolCodeEnum[]) => {
      setLoading(true);
      const res = await handleCheck(printTools).finally(() =>
        setLoading(false),
      );
      if (res?.every((item) => item.openStatus)) {
        //所需打印组件已全部启动
        modalContextRef?.current?.destroy();
        modalContextRef.current = null;
        afterReCheck?.();
      } else {
        //所需打印组件未全部启动
        const names = res
          ?.filter((item) => !item.openStatus)
          ?.map((item) => item.name)
          ?.join('、');
        msgWarn(`未检测到${names}打印组件，请启动后刷新浏览器重试`);
      }
    },
    [afterReCheck, handleCheck],
  );

  const checkOpenPrintAssistant = useCallback(
    async (printTools: PrintToolCodeEnum[]) => {
      setLoading(true);
      const res = await handleCheck(printTools).finally(() =>
        setLoading(false),
      );
      if (res.length) {
        if (res?.every((item) => item.openStatus)) {
          //所需打印组件已全部启动
          return Promise.resolve(true);
        } else {
          //所需打印组件未全部启动
          const list = res?.filter((item) => !item.openStatus);
          const names = list.map((item) => item.name)?.join('、');

          //下载打印组件
          const handleDownload = () => {
            list?.forEach((item) => {
              item.downloadUrl && window.open(item.downloadUrl);
            });
          };

          if (!modalContextRef.current) {
            modalContextRef.current = Modal.confirm({
              title: '提示',
              width: 520,
              icon: null,
              footer: null,
              closable: true,
              onCancel: () => {
                modalContextRef.current = null;
              },
              content: (
                <Flex vertical>
                  <Alert
                    message={
                      <>
                        未检测到
                        <span className="text-primary">{names}</span>
                        打印组件
                      </>
                    }
                    type="warning"
                    showIcon
                    className="mt-base"
                  />
                  <div style={{ marginTop: 8, marginBottom: 12 }}>
                    请确认已安装并启动最新打印组件，启动后刷新浏览器重试；
                    <br />
                    若仍无响应，请重启打印组件并刷新浏览器重试。
                  </div>
                  <Space className="mt-base justify-end">
                    <Button onClick={handleDownload}>下载打印组件</Button>
                    <Button
                      type="primary"
                      onClick={() => handleReCheck(printTools)}
                    >
                      已安装重新检测
                    </Button>
                  </Space>
                </Flex>
              ),
            });
          }
        }
      }
    },
    [handleCheck, handleReCheck],
  );

  return {
    loading,
    checkOpenPrintAssistant,
  };
};
