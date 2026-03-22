export type EntryButtonProps = {
  icon: string;
  label: string;
  onClick: () => void;
};

export type FreightFareModalFormData = {
  defaultFareTemplateId: string | undefined;
  distributionGoodsFareTemplateType: number;
};

export type SortTopGoodsModalRef = {
  showModal: () => void;
};
