import { useCallback, useMemo, useState } from 'react';
import type { ScanQRCodeProps } from './ScanQRCode.types';
import type { QRCodeProps } from '@slt/base-ui';

export const useScanQRCode = (params: ScanQRCodeProps) => {
  const {
    defaultQRCodeUrl = '',
    scanFailTips,
    onGetQRCodeUrl,
    onRefresh,
    onGetScanResult,
  } = params;

  const [codeUrl, setCodeUrl] = useState(defaultQRCodeUrl);
  const [status, setStatus] = useState<QRCodeProps['status']>('active');
  const [isScanFail, setIsScanFail] = useState(false);

  /** 获取二维码链接 */
  const handleGetQRCodeUrl = useCallback(async () => {
    setStatus('loading');
    const res = await onGetQRCodeUrl();
    const { success, data } = res;
    if (success && data) {
      setCodeUrl(data);
      setStatus('active');
    } else {
      setStatus('expired');
    }
  }, [onGetQRCodeUrl]);

  /** 刷新二维码 */
  const handleRefresh = useCallback(() => {
    setIsScanFail(false);
    setCodeUrl('');
    handleGetQRCodeUrl();
    onRefresh?.();
  }, [handleGetQRCodeUrl, onRefresh]);

  /** 获取扫码结果 */
  const handleScanResult = useCallback(async () => {
    if (!onGetScanResult) {
      return;
    }

    const res = await onGetScanResult();
    setIsScanFail(!res);
  }, [onGetScanResult]);

  const isLoading = useMemo(() => status === 'loading', [status]);
  const isExpired = useMemo(() => status === 'expired', [status]);

  return {
    codeUrl,
    status,
    isScanFail,
    isLoading,
    isExpired,
    scanFailTips,
    handleRefresh,
    handleScanResult,
  };
};
