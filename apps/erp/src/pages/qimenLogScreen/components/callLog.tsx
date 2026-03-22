import { useCallback, useMemo, useState } from 'react';
import ReactJson from 'react-json-view';
import { parseJSON } from '@slt/base-utils';
import {
  Typography,
  Flex,
  type ModalProps,
  useDesignToken,
  Drawer,
} from '@slt/base-ui';

const { Text, Link } = Typography;

const commonStyle = {
  height: 'calc(50vh - 100px)',
  overflow: 'auto',
  border: '1px solid #4096ff',
  borderRadius: 4,
};

export const CallLogModal = (
  params: Omit<ModalProps, 'type'> & {
    invokeRequest: string;
    invokeResponse: string;
  },
) => {
  const { invokeRequest, invokeResponse } = params;
  const [visible, setVisible] = useState(false);

  const token = useDesignToken();

  const onOpen = useCallback(() => {
    setVisible(true);
  }, []);

  const onClose = useCallback(() => {
    setVisible(false);
  }, []);

  const newInvokeRequest = useMemo(() => {
    const data = parseJSON<{
      methodEnum: string;
      request: string;
    }>(invokeRequest, 'object');
    return {
      ...data,
      request: parseJSON(data?.request, 'object'),
    };
  }, [invokeRequest]);

  const newInvokeResponse = useMemo(() => {
    const data = parseJSON(invokeResponse, 'object');
    return data && typeof data === 'object' ? data : {};
  }, [invokeResponse]);

  return (
    <>
      <Link authId="872" onClick={onOpen}>
        日志
      </Link>
      <Drawer title="接口日志" onClose={onClose} open={visible} size="large">
        <Flex vertical gap={24}>
          <Flex vertical gap={4}>
            <Flex gap={4} align="center">
              <div
                className="h-[20px] w-[3px]"
                style={{ background: token.colorPrimary }}
              />
              <Text
                className="text"
                style={{ fontWeight: 'bold', fontSize: token.fontSizeLG }}
              >
                请求报文
              </Text>
            </Flex>
            <ReactJson
              src={newInvokeRequest}
              displayObjectSize={false}
              displayDataTypes={false}
              quotesOnKeys={false}
              name={false}
              style={{ ...commonStyle, height: 'calc(50vh)' }}
            />
          </Flex>
          <Flex vertical gap={4}>
            <Flex gap={4} align="center">
              <div
                className="h-[20px] w-[3px]"
                style={{ background: token.colorPrimary }}
              />
              <Text
                className="text"
                style={{ fontWeight: 'bold', fontSize: token.fontSizeLG }}
              >
                响应报文
              </Text>
            </Flex>
            <ReactJson
              src={newInvokeResponse}
              displayObjectSize={false}
              displayDataTypes={false}
              quotesOnKeys={false}
              name={false}
              style={{ ...commonStyle, height: 'calc(50vh - 200px)' }}
            />
          </Flex>
        </Flex>
      </Drawer>
    </>
  );
};
