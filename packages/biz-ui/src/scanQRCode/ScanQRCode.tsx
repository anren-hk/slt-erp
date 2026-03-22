import { forwardRef, useImperativeHandle } from 'react';
import {
  CloseCircleFilled,
  Flex,
  QrcodeOutlined,
  ReloadOutlined,
  Spin,
} from '@slt/base-ui';
import type { ScanQRCodeProps, ScanQRCodeRef } from './ScanQRCode.types';
import { useScanQRCode } from './useScanQRCode';

export const ScanQRCode = forwardRef<ScanQRCodeRef, ScanQRCodeProps>(
  (props, ref) => {
    const {
      codeUrl,
      isLoading,
      isExpired,
      isScanFail,
      scanFailTips,
      handleRefresh,
      handleScanResult,
    } = useScanQRCode(props);

    useImperativeHandle(ref, () => ({
      refresh: handleRefresh,
      scanResult: handleScanResult,
    }));

    return (
      <Flex vertical justify="center" align="center" className="h-full w-full">
        {isLoading ? (
          <Flex justify="center" align="center" className="h-[204px]">
            <Spin spinning />
          </Flex>
        ) : null}
        {codeUrl && !isLoading ? (
          <iframe src={codeUrl} className="h-[400px] w-full overflow-hidden" />
        ) : null}
        {isScanFail || isExpired ? (
          <Flex vertical align="center" className="relative">
            <Flex
              justify="center"
              align="center"
              className="absolute left-0 top-0 z-10 h-[240px] w-[240px] border border-solid border-fill text-lg"
            >
              <a onClick={handleRefresh}>
                <ReloadOutlined className="mr-xs" />
                点击刷新
              </a>
            </Flex>
            <QrcodeOutlined className="text-[240px] opacity-10" />
            <Flex gap={8} className="mt-lg text-lg text-red">
              <CloseCircleFilled />
              {isExpired ? '二维码失效' : '扫码失败'}
            </Flex>
            {scanFailTips ? (
              <span className="mt-xxs text-red">{scanFailTips}</span>
            ) : null}
          </Flex>
        ) : null}
      </Flex>
    );
  },
);
