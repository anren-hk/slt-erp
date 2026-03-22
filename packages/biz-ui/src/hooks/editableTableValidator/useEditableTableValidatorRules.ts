import { useCallback, useMemo } from 'react';
import { isArray, isNil, isObject } from 'lodash-es';
import type { CommonRecord } from '@slt/base-utils';
import { useAsyncValidator } from './useAsyncValidator';
import type { EditableTableValidatorRulesProps } from './type';

/**编辑表格表单校验规则*/
export const useEditableTableValidatorRules = <T extends CommonRecord>(
  props: EditableTableValidatorRulesProps,
) => {
  const {
    editableTableRef,
    isValidate = true,
    virtual = true,
    emptyMsg = '请添加',
    extraRules = [],
    validateTrigger = 'onSubmit',
    isValidateTableEmpty = true,
    hasChildren = false,
  } = props;

  const { onSchemaValidate } = useAsyncValidator({
    editableTableRef,
    hasChildren,
  });

  const handleValidate = useCallback(
    async (_: unknown, params: T | T[]) => {
      /**如果不需要校验也执行，以便清除上一次校验的错误提示 */
      void editableTableRef?.current?.validateFields();

      /**兼容编辑表格只能有一条数据且赋值为对象的情况 */
      let list: T[] = [];
      if (!isNil(params) && isObject(params) && !isArray(params)) {
        list = [params];
      } else if (isArray(params)) {
        list = params;
      }

      if (isValidate) {
        if (isValidateTableEmpty && !list?.length) {
          return Promise.reject(new Error(emptyMsg));
        }

        if (virtual) {
          await onSchemaValidate(list);
        } else {
          const result = await editableTableRef?.current?.getValidateErrors();
          if (result?.length) {
            const firstErrorIdx = result.findIndex((item) => !!item);
            const errorText = result?.[firstErrorIdx]?.join('、');
            if (errorText) {
              return Promise.reject(
                new Error(`第${firstErrorIdx + 1}行校验未通过（${errorText}）`),
              );
            }
          }
        }
      }

      return Promise.resolve();
    },
    [editableTableRef, emptyMsg, isValidate, onSchemaValidate, virtual],
  );

  const rules = useMemo(() => {
    return [
      {
        validateTrigger,
        validator: handleValidate,
      },
      ...extraRules,
    ];
  }, [extraRules, handleValidate, validateTrigger]);

  return { rules };
};
