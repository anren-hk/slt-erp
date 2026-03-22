import type { freightTemplateListName } from './constants';

export type RolloutSettingsModalRef = {
  showModal: () => void;
  closeModal: () => void;
};

export type XhsContentFormData = {
  [freightTemplateListName]: Array<string>;
};

export type DyContentFormData = {
  [freightTemplateListName]: Array<string>;
  startSaleType: number;
  reduceType: number;
  preSellType: number;
  deliveryDelayDay: number;
};

export type TbContentFormData = {
  [freightTemplateListName]: Array<string>;
  startTime: number;
  reduceType: number;
  deliveryTimeType: number;
  tbDeliveryTime: number;
};
