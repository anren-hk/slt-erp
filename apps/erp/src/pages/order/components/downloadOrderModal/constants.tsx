import type { TabsProps } from '@slt/base-ui';

export enum DownloadOrderType {
  /**按时间段下载 */
  Time = '1',
  /**按外部平台单号下载 */
  PlatformNo = '2',
}

export const downloadOrderItems: TabsProps['items'] = [
  {
    key: DownloadOrderType.Time,
    label: '按时间下载',
  },
  {
    key: DownloadOrderType.PlatformNo,
    label: '按线上交易单号下载',
  },
];
