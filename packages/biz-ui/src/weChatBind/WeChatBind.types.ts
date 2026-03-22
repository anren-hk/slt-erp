export type WeChatBindProps = {
  /** 是否绑定微信
   * @default false
   */
  isBound?: boolean;
  /** 二维码默认链接 */
  defaultQRCodeUrl?: string;
  /** 更新用户信息 */
  onUpdate?: () => void;
};

export type StatusRenderInfo = {
  status: 'active' | 'expired' | 'loading' | 'scanned';
  onRefresh?: () => void;
};
