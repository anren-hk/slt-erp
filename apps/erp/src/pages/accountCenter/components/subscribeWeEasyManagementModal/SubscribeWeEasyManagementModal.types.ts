export type SubscribeWeEasyManagementModalProps = {
  /** 失败按钮文案 */
  failButtonText?: string;
  /**  */
  userId?: string;
  /**  */
  memberVerificationId?: string;
  /** 完成开通 */
  onFinish?: () => void;
  /** failed */
  onFailed?: () => void;
  /** 关闭弹窗的回调 */
  onClose?: (value?: boolean) => void;
};

export type SubscribeWeEasyManagementModalRef = {
  showModal: () => void;
  onCancel: () => void;
};

/** 隐私政策协议 */
export const securityPolicyUrl =
  'https://staticcdn.shuliantong.cn/import/fund/%E6%96%87%E6%A1%A3/%E5%BE%AE%E4%BC%97%E9%93%B6%E8%A1%8C%E4%BC%81%E4%B8%9A%E8%B4%A6%E6%88%B7%E6%9C%8D%E5%8A%A1%E5%B0%8F%E7%A8%8B%E5%BA%8F%E9%9A%90%E7%A7%81%E6%94%BF%E7%AD%96V1.5.pdf';
