import type { YTResponse } from '@slt/net';

export enum PollingStatus {
  /** 轮询中 */
  InPolling = 1,
  /** 扫码成功 */
  ScanSuccess = 2,
  /** 扫码失败 */
  ScanFailed = 3,
}

export type ScanQRCodeRef = {
  refresh: () => void;
  scanResult: () => void;
};

export type ScanQRCodeProps = {
  /** 二维码默认链接 */
  defaultQRCodeUrl?: string;
  /** 扫码失败提示语 */
  scanFailTips?: string;
  /** 获取二维码链接 */
  onGetQRCodeUrl: () => Promise<{ success?: boolean; data?: string }>;
  /** 刷新二维码额外操作 */
  onRefresh?: () => void;
  /** 获取二维码扫码结果 */
  onGetScanResult?: () => Promise<boolean>;
};

export type StatusRenderInfo = {
  status: 'active' | 'expired' | 'loading' | 'scanned';
  onRefresh?: () => void;
};
