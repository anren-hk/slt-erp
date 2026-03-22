import type { BasicPlatformRolloutPreCheckDTO } from '@slt/services';

export type RolloutConfirmModalRef = {
  showModal: (data: BasicPlatformRolloutPreCheckDTO) => void;
  closeModal: (isClearEditPriceSource?: boolean) => void;
};
