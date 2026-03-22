import {
  inputNumberProps,
  SysTooltip,
  type FormItemConfigDTO,
  type TableColumnType,
  type EditableTableProps,
} from '@slt/base-ui';
import {
  formatDateAndTime,
  isEmptyValue,
  type CommonRecord,
} from '@slt/base-utils';
import type { FieldCustomBusinessType } from '@slt/utils';
import {
  FieldCustomFieldType,
  maxInputPrice,
  negativeInputPrice,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import { getFieldCustomTitle } from './utils';
import { useFetchFieldCustomData } from './useFetchFieldCustomData';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CustomFieldValue } from '@slt/services';
import { isEmpty, isNil } from 'lodash-es';
import dayjs from 'dayjs';
import { useStyles } from './useStyle';

export const useFieldCustom = <
  T extends CommonRecord = CommonRecord,
  K extends CommonRecord = CommonRecord,
>(
  businessType: FieldCustomBusinessType,
  needExport = true,
) => {
  const { styles } = useStyles();

  const { data, isFirstLoading: isLoadingConfig } =
    useFetchFieldCustomData(businessType);

  const searchColumns = useMemo((): QueryFormListItem[] => {
    if (!data.length) {
      return [];
    }

    return [
      {
        type: 'collection',
        key: 'customFieldValueQuery',
        settingsConfig: {
          label: '自定义字段',
          groupFields: [
            'fieldCustom_placeholder',
            ...data.map((item) => item.fieldCode),
          ],
        },
        fieldProps: {
          nameOptions: [
            {
              type: 'input',
              formItemProps: {
                label: '自定义字段',
                // 实际上没有这个值，单纯占位使用
                name: 'fieldCustom_placeholder',
              },
              fieldProps: {
                placeholder: `请选择需要查询的自定义字段`,
                disabled: true,
              },
            },
            ...data.map((item) => {
              const { fieldType, fieldCode, displayName } = item;

              if (fieldType === FieldCustomFieldType.数值) {
                return {
                  type: 'rangeInputNumber',
                  formItemProps: {
                    label: displayName,
                    name: fieldCode,
                  },
                  fieldProps: {
                    fieldNames: {
                      start: 'fieldCustom_minValue',
                      end: 'fieldCustom_maxValue',
                    },
                    min: 0,
                    max: maxInputPrice,
                    ...inputNumberProps.unitPrice,
                  },
                };
              }

              if (fieldType === FieldCustomFieldType.日期) {
                return {
                  type: 'rangePicker',
                  formItemProps: {
                    label: displayName,
                    name: fieldCode,
                  },
                  fieldProps: {
                    format: 'YYYY-MM-DD',
                    fieldNames: {
                      start: 'fieldCustom_startDate',
                      end: 'fieldCustom_endDate',
                    },
                  },
                };
              }

              return {
                type: 'input',
                formItemProps: {
                  label: displayName,
                  name: fieldCode,
                },
                fieldProps: {
                  allowClear: true,
                },
              };
            }),
          ],
        },
      },
    ];
  }, [data]);

  const columns = useMemo((): TableColumnType<T>[] => {
    return data.map((item) => ({
      title: item.displayName,
      tooltips: `${getFieldCustomTitle(businessType)}-${item.fieldName}`,
      key: item.fieldCode,
      needExport,
      render: (_, record) => {
        const target = (
          record.customFieldValueList as CustomFieldValue[]
        )?.find((v) => v.fieldCode === item.fieldCode);
        return target?.fieldValue ?? '-';
      },
    }));
  }, [businessType, data, needExport]);

  const editColumns = useMemo((): EditableTableProps<K>['columns'] => {
    return data.map((item) => ({
      title: item.displayName,
      tooltips: `${getFieldCustomTitle(businessType)}-${item.fieldName}`,
      key: item.fieldCode,
      needExport,
      render(record, index) {
        const target = (
          record?.customFieldValueList as CustomFieldValue[]
        )?.find((v) => v.fieldCode === item.fieldCode);
        return target?.fieldValue ?? '-';
      },
    }));
  }, [businessType, data, needExport]);

  const exportColumns = useMemo(() => {
    return data.map((item) => ({
      exportColumn: item.fieldCode,
      exportShowName: item.displayName,
    }));
  }, [data]);

  const getConfigForm = useCallback(
    (disabled: boolean): FormItemConfigDTO[] => {
      return data.map((item) => {
        const { fieldType, fieldCode, fieldName, displayName, required } = item;

        if (fieldType === FieldCustomFieldType.数值) {
          return {
            type: 'inputNumber',
            formItemProps: {
              className: styles.fieldCustomFormItem,
              label: (
                <div className="inline-flex items-center">
                  {displayName}
                  <SysTooltip
                    title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
                    wrapperClassName="self-start"
                    className="h-[32px] cursor-help"
                  />
                </div>
              ),
              name: ['customFieldValueRequestMap', fieldCode],
              rules: required
                ? [{ required: true, message: `请输入${displayName}` }]
                : undefined,
            },
            fieldProps: {
              disabled,
              placeholder: '请输入',
              min: negativeInputPrice,
              max: maxInputPrice,
              ...inputNumberProps.unitPrice,
            },
          };
        }

        if (fieldType === FieldCustomFieldType.日期) {
          return {
            type: 'datePicker',
            formItemProps: {
              className: styles.fieldCustomFormItem,
              label: (
                <div className="inline-flex items-center">
                  {displayName}
                  <SysTooltip
                    title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
                    wrapperClassName="self-start"
                    className="h-[32px] cursor-help"
                  />
                </div>
              ),
              name: ['customFieldValueRequestMap', fieldCode],
              rules: required
                ? [{ required: true, message: `请选择${displayName}` }]
                : undefined,
            },
            fieldProps: {
              placeholder: '请选择',
              disabled,
            },
          };
        }

        return {
          type: 'input',
          formItemProps: {
            className: styles.fieldCustomFormItem,
            label: (
              <div className="inline-flex items-center">
                {displayName}
                <SysTooltip
                  title={`${getFieldCustomTitle(businessType)}-${fieldName}`}
                  wrapperClassName="self-start"
                  className="h-[32px] cursor-help"
                />
              </div>
            ),
            name: ['customFieldValueRequestMap', fieldCode],
            rules: required
              ? [{ required: true, message: `请输入${displayName}` }]
              : undefined,
          },
          fieldProps: {
            disabled,
            placeholder: '请输入',
            showCount: true,
            maxLength: 100,
          },
        };
      }) as FormItemConfigDTO[];
    },
    [businessType, data, styles.fieldCustomFormItem],
  );

  const transformCustomFieldValueParams = useCallback(
    (
      params?: Record<
        string,
        | string
        | {
            type: number;
            value: string;
          }
      >,
    ): CustomFieldValue[] | undefined => {
      const result: CustomFieldValue[] = [];
      Object.entries(params ?? {}).forEach(([key, value]) => {
        if (!isNil(value)) {
          const targetField = data.find((item) => item.fieldCode === key);

          const isDate = targetField?.fieldType === FieldCustomFieldType.日期;
          const isObject = typeof value === 'object' && 'type' in value;
          if (isObject) {
            const objValues = !isNil(value?.value) ? String(value?.value) : '';
            result.push({
              businessType,
              fieldCode: key,
              displayName: targetField?.displayName,
              valueSource: value?.type,
              fieldValue: isDate
                ? formatDateAndTime(value?.value, 'YMD')
                : objValues,
            });
          }
          if (!isObject) {
            result.push({
              businessType,
              fieldCode: key,
              displayName: targetField?.displayName,
              fieldValue: isDate
                ? formatDateAndTime(value, 'YMD')
                : String(value),
            });
          }
        }
      });
      return result.length ? result : undefined;
    },
    [businessType, data],
  );

  const transformCustomFieldValueDTO = useCallback(
    (params?: CustomFieldValue[], shouldReturnObject = false) => {
      const result: CommonRecord = {};

      (params ?? []).forEach((item) => {
        const { fieldCode, fieldValue } = item;
        if (shouldReturnObject && isNil(fieldValue) && !isNil(fieldCode)) {
          result[fieldCode] = {
            type: item.valueSource,
            value: item.fieldValue,
          };
        }
        if (!isEmptyValue(fieldValue)) {
          const targetFieldType = data.find(
            (item) => item.fieldCode === fieldCode,
          )?.fieldType;

          if (targetFieldType === FieldCustomFieldType.数值) {
            if (shouldReturnObject) {
              result[item.fieldCode] = {
                type: item.valueSource,
                value: item.fieldValue,
              };
            } else {
              result[item.fieldCode] = Number(item.fieldValue);
            }

            return;
          }

          if (targetFieldType === FieldCustomFieldType.日期) {
            result[item.fieldCode] = dayjs(item.fieldValue);
            return;
          }

          result[item.fieldCode] = item.fieldValue;
        }
      });
      return isEmpty(result) ? undefined : result;
    },
    [data],
  );

  const transformCustomFieldSearchParams = useCallback(
    (values: CommonRecord) => {
      // 找到数据中的自定义字段数据
      const fieldCustom = data.find((item) => item.fieldCode in values);

      if (!fieldCustom) {
        return values;
      }

      let needSearch = false;

      const {
        fieldCustom_minValue,
        fieldCustom_maxValue,
        fieldCustom_startDate,
        fieldCustom_endDate,
        ...restValues
      } = values;

      const { fieldCode, fieldType } = fieldCustom;

      const fieldValue = restValues[fieldCode] as string;

      // 移除原本字段
      Reflect.deleteProperty(restValues, fieldCode);

      const customFieldValueQuery: {
        fieldCode: string;
        fieldType: FieldCustomFieldType;
        businessType: FieldCustomBusinessType;
        textValue?: string;
        minValue?: number;
        maxValue?: number;
        startDate?: string;
        endDate?: string;
      } = { fieldCode, fieldType, businessType };

      // 再获取值时，直接获取Range组件外层的值，因为做了格式化处理
      if (fieldType === FieldCustomFieldType.日期) {
        if (fieldCustom_startDate && fieldCustom_endDate) {
          customFieldValueQuery.startDate = fieldCustom_startDate as string;
          customFieldValueQuery.endDate = fieldCustom_endDate as string;
          needSearch = true;
        }
      } else if (fieldType === FieldCustomFieldType.数值) {
        if (!isNil(fieldCustom_minValue)) {
          customFieldValueQuery.minValue = fieldCustom_minValue as number;
          needSearch = true;
        }

        if (!isNil(fieldCustom_maxValue)) {
          customFieldValueQuery.maxValue = fieldCustom_maxValue as number;
          needSearch = true;
        }
      } else {
        if (!isNil(fieldValue)) {
          customFieldValueQuery.textValue = fieldValue;
          needSearch = true;
        }
      }

      return needSearch
        ? {
            ...restValues,
            customFieldValueQuery,
          }
        : values;
    },
    [businessType, data],
  );

  return {
    isLoadingConfig,
    searchColumns,
    columns,
    exportColumns,
    getConfigForm,
    transformCustomFieldValueParams,
    transformCustomFieldValueDTO,
    transformCustomFieldSearchParams,
    customerFieldData: data,
    editColumns,
  };
};
