export type StaffWechatBindModalProps = {
  reload?: () => void;
};

export type StaffWechatBindModalRef = {
  onShowModal?: (id: number | string, scanned?: boolean) => void;
};
