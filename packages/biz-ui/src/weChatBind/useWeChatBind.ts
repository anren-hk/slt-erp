import { useCallback, useEffect, useRef, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import {
  iacWechatBind,
  iacWechatBindCallback,
  iacWechatUnbind,
  type IacWechatBindCallbackParams,
} from '@slt/services';
import { net } from '@slt/net';
import type { WeChatBindProps } from './WeChatBind.types';
import type { ScanQRCodeRef } from '../scanQRCode/ScanQRCode.types';
import { getWxScanUrlRoute } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

export const useWeChatBind = (params: WeChatBindProps) => {
  const { onUpdate } = params;
  const [unbindLoading, setUnbindLoading] = useState(false);

  const scanQRCodeRef = useRef<ScanQRCodeRef>(null);

  const onGetQRCodeUrl = useCallback(async () => {
    const urlRoute = getWxScanUrlRoute({ type: 'userBindScan' });
    const res = await net.fetch(iacWechatBind({ urlRoute }));
    const { success, data } = res;
    if (success && data) {
      return { success: true, data };
    }
    return { success: false };
  }, []);

  /** 解除绑定 */
  const handleUnbind = useCallback(async () => {
    setUnbindLoading(true);
    const res = await net.fetch(iacWechatUnbind()).finally(() => {
      setUnbindLoading(false);
    });

    const { success } = res;
    if (success) {
      msgSuccess('解绑成功');
      onUpdate?.();
      scanQRCodeRef.current?.refresh();
    }
  }, [onUpdate]);

  /** 获取绑定微信结果 */
  const handleGetScanResult = useCallback(async () => {
    const scanStr = sessionStorage.getItem('userBindScan');
    sessionStorage.removeItem('userBindScan');
    const params = parseJSON<IacWechatBindCallbackParams>(scanStr || '');
    if (!params) {
      return false;
    }

    const res = await net.fetch(iacWechatBindCallback(params));
    if (res.success) {
      msgSuccess('微信绑定成功');
      onUpdate?.();
      return true;
    }

    return false;
  }, [onUpdate]);

  useEffect(() => {
    if (sessionStorage.getItem('userBindScan')) {
      // 微信绑定扫码后重刷页面，获取绑定结果
      scanQRCodeRef?.current?.scanResult();
    } else {
      // 获取绑定二维码
      scanQRCodeRef?.current?.refresh();
    }
  }, []);

  return {
    ...params,
    scanQRCodeRef,
    unbindLoading,
    onGetQRCodeUrl,
    handleUnbind,
    handleGetScanResult,
  };
};
