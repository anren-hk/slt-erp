export type DownloadOrderModalProps = {
  /**原始订单、系统订单 */
  type: 'originOrder' | 'systemOrder';
  title?: string;
  authId?: string;
  reload?: () => void;
};
