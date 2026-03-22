import type { Dayjs } from 'dayjs';

export type DownloadOrderModalProps = {
  authId?: string;
  /**原始订单、系统订单 */
  type: 'originOrder' | 'systemOrder';
};

export type FormValues = {
  /**时间范围 */
  orderDownload?: [Dayjs, Dayjs];
  /**快团团平台业务类型 */
  kttDownloadType?: number;
  /**抖音订单类型 */
  dyOrderType?: number;
};
