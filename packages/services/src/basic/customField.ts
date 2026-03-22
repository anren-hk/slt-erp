import type { YTRequest } from '@slt/net';
import type { FieldCustomBusinessType, FieldCustomFieldType } from '@slt/utils';
import type {
  CustomFieldRequests,
  GoodsInfoFieldCustomDetailSource,
  GoodsInfoFieldCustomSetting,
} from './customField.interface';

export const customFieldList = (data: {
  businessType: FieldCustomBusinessType;
  show?: boolean;
}): YTRequest<GoodsInfoFieldCustomSetting[]> => {
  return {
    url: '/basic/custom/field/list',
    data,
  };
};

export const customNumberFieldGet = (data: {
  businessType: FieldCustomBusinessType;
  fieldType?: FieldCustomFieldType;
}): YTRequest<GoodsInfoFieldCustomDetailSource[]> => {
  return {
    url: '/basic/custom/field/combination/select/input/detail/source',
    data,
  };
};

export const customFieldSetting = (data: {
  businessType: FieldCustomBusinessType;
  customFieldRequests: CustomFieldRequests[];
}): YTRequest<unknown> => {
  return {
    url: '/basic/custom/field/setting',
    data,
  };
};

export const customFieldReset = (data: {
  businessType: FieldCustomBusinessType;
}): YTRequest<unknown> => {
  return {
    url: '/basic/custom/field/reset',
    data,
  };
};
