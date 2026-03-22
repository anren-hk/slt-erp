import { useCallback, useEffect, useRef } from 'react';
import type { ScanQRCodeRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  iacAnonWechatLogin,
  iacAnonWechatQrCode,
  type IacWechatBindCallbackParams,
} from '@slt/services';
import type { ScanQRCodeLoginProps } from './ScanQRCodeLogin.types';
import { getWxScanUrlRoute } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

export const useScanQRCodeLogin = (props: ScanQRCodeLoginProps) => {
  const { onLoginSuccess } = props;
  const scanQRCodeRef = useRef<ScanQRCodeRef>(null);

  const { search } = window.location;
  const searchParams = Object.fromEntries(new URLSearchParams(search ?? ''));
  const { isScan, code, state } = searchParams;

  /** 获取微信扫码链接 */
  const handleGetQRCodeUrl = useCallback(async () => {
    const urlRoute = getWxScanUrlRoute({ type: 'loginScan' });
    const res = await net.fetch(iacAnonWechatQrCode({ urlRoute }));
    const { success, data } = res;
    if (success && data) {
      return { success: true, data };
    } else {
      return { success: false };
    }
  }, []);

  const handleGetLoginScanCallback = useCallback(async () => {
    const scanStr = sessionStorage.getItem('loginScan');
    sessionStorage.removeItem('loginScan');
    const params = parseJSON<IacWechatBindCallbackParams>(scanStr || '');
    if (!params) {
      return false;
    }

    const res = await net.fetch(iacAnonWechatLogin(params));
    if (res.success) {
      onLoginSuccess?.();
      return true;
    } else {
      // 登录扫码失败
      return false;
    }
  }, [onLoginSuccess]);

  useEffect(() => {
    if (sessionStorage.getItem('loginScan')) {
      // 微信扫码后重定向回到登录页
      scanQRCodeRef.current?.scanResult();
    } else {
      scanQRCodeRef.current?.refresh();
    }
  }, [isScan, code, state]);

  return {
    ...props,
    scanQRCodeRef,
    handleGetQRCodeUrl,
    handleGetLoginScanCallback,
  };
};
