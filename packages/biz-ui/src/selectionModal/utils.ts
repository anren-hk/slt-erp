import type { LabeledValue, RowSelectionType, SelectValue } from '@slt/base-ui';
import type { RawValue } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import { defaultFieldNames } from './constants';

/** 根据selectionType，处理返回给Select的数据 */
export const dealWithSelectData = <DataType extends CommonRecord>(p: {
  data: Array<DataType>;
  selectionType: RowSelectionType;
  fieldNames: {
    label?: string;
    value?: RawValue;
  };
  labelInValue: boolean;
}): SelectValue => {
  const { data, selectionType, fieldNames, labelInValue } = p;
  const {
    label: labelKey = defaultFieldNames.label,
    value: valueKey = defaultFieldNames.value,
  } = fieldNames;

  let mappedData: Array<LabeledValue> | Array<RawValue>;

  if (labelInValue) {
    mappedData = data.map((r) => {
      return { label: r[labelKey], value: r[valueKey] } as LabeledValue;
    });
  } else {
    mappedData = data.map((r) => {
      return r[valueKey] as RawValue;
    });
  }

  switch (selectionType) {
    case 'checkbox': {
      return mappedData;
    }
    case 'radio': {
      return mappedData[0];
    }
  }
};
