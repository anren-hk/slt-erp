import type { FieldCustomBusinessType, FieldCustomFieldType } from '@slt/utils';

export interface GoodsInfoFieldCustomDetailSource {
  code: number;
  desc: string;
  extra: string;
}

export interface GoodsInfoFieldCustomSetting {
  id: string;
  fieldCode: string;
  fieldType: FieldCustomFieldType;
  fieldName: string;
  displayName: string;
  show: boolean;
  required: boolean;
}

export type CustomFieldRequests = Pick<
  GoodsInfoFieldCustomSetting,
  'id' | 'fieldCode' | 'displayName' | 'show' | 'required'
>;

export type CustomFieldValue = {
  fieldCode: string;
  fieldValue: string;
  businessType: FieldCustomBusinessType;
  displayName?: string;
  valueSource?: number;
};
