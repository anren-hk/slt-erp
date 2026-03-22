export type AddLogisticsTemplateProps = {
  onReload: () => void;
};

export type AddOtherTemplateProps = {
  onReload: () => void;
};

export type AddLogisticsTemplateFormValues = {
  channelNo: string;
  resourceLogisticsId: string;
  standardTemplateId: string;
  templateName: string;
  width: number;
  height: number;
  preset: boolean;
  remark?: string;
};

export type AddOtherTemplateFormValues = {
  templateClassify: string;
  templateName: string;
  width: number;
  height: number;
  preset: boolean;
  remark?: string;
};
