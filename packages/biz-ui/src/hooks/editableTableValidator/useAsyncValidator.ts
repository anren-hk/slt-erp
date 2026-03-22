import { useCallback } from 'react';
import { cloneDeep, isEmpty } from 'lodash-es';
import Schema from 'async-validator';
import type { Rules, ValidateError } from 'async-validator';
import type { FormRule } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type {
  AsyncValidatorProps,
  ColumnsInfoDTO,
  CustomRuleProps,
  DescriptorProps,
  ValidateResult,
} from './type';

const flattenArray = (arr: CommonRecord[]) => {
  const result: CommonRecord[] = [];

  arr.forEach((item) => {
    // 创建当前项的深拷贝
    const itemCopy = cloneDeep(item);

    // 如果有children，将children从拷贝中移除
    if (itemCopy.children) {
      delete itemCopy.children;
    }

    // 将处理后的项加入结果数组
    result.push(itemCopy);

    // 如果原始项有children，递归处理children
    const children = item?.children as CommonRecord[] | undefined;
    if (children && Array.isArray(children) && children.length > 0) {
      const flattenedChildren = flattenArray(children);
      result.push(...flattenedChildren);
    }
  });

  return result;
};

export const useAsyncValidator = (props: AsyncValidatorProps) => {
  const { editableTableRef, hasChildren } = props;

  const getRules = useCallback(
    (paramsColumns?: ColumnsInfoDTO[]) => {
      const rules: DescriptorProps = {};
      const customRules: CustomRuleProps[] = [];
      const columns =
        paramsColumns ??
        (editableTableRef?.current?.getColumns() as ColumnsInfoDTO[]);

      if (columns?.length) {
        columns?.forEach((item) => {
          const { formItemProps, dataIndex, key, children } = item;
          const fieldName = dataIndex || key;
          const newFormItemProps =
            typeof formItemProps === 'function'
              ? formItemProps?.()
              : formItemProps;

          /**antd表单内置rules校验规则 */
          if (newFormItemProps?.rules?.length) {
            rules[fieldName] = newFormItemProps?.rules;
          }

          /**editableTable自定义校验规则-rulesWithRecord */
          if (newFormItemProps?.rulesWithRecord) {
            customRules.push({
              key: fieldName,
              rulesWithRecord: newFormItemProps?.rulesWithRecord,
            });
          }
          if (hasChildren && children?.length) {
            const { rules: childrenRules, customRules: childrenCustomRules } =
              getRules(children);

            Object.assign(rules, childrenRules);
            customRules.push(...childrenCustomRules);
          }
        });
      }

      return {
        rules,
        customRules,
      };
    },
    [hasChildren, editableTableRef],
  );

  const validateItem = useCallback(
    (
      item: CommonRecord,
      descriptor: DescriptorProps,
    ): Promise<{
      errors: ValidateError[] | null;
    }> => {
      const schema = new Schema(descriptor as Rules);
      return new Promise((resolve) => {
        void schema.validate(
          item,
          { first: false, suppressWarning: true },
          (errors) => {
            resolve({ errors });
          },
        );
      });
    },
    [],
  );

  const onSchemaValidate = useCallback(
    async (dataSource: CommonRecord[]) => {
      if (dataSource?.length) {
        const newDataSource = hasChildren
          ? flattenArray(dataSource)
          : dataSource;
        const { rules, customRules } = getRules();
        let validateResult: ValidateResult | null = null;
        if (!isEmpty(rules) || customRules?.length) {
          for (let i = 0; i < newDataSource.length; i++) {
            const record = newDataSource[i];

            /**antd表单内置rules校验规则 */
            const descriptor = { ...rules };

            /**editableTable自定义校验规则-rulesWithRecord */
            if (customRules?.length) {
              customRules?.forEach((item) => {
                const { key, rulesWithRecord } = item;
                const ruleList = rulesWithRecord?.(
                  record,
                ) as unknown as FormRule[];
                descriptor[key] = [
                  ...(descriptor[key] || []),
                  ...(ruleList || []),
                ];
              });
            }

            // eslint-disable-next-line no-await-in-loop
            const result = await validateItem(record, descriptor);
            if (result?.errors?.length) {
              validateResult = {
                rowNo: i + 1,
                errors: result.errors,
              };
              break;
            }
          }
        }

        if (validateResult?.rowNo && validateResult?.errors?.length) {
          const errorText = validateResult.errors
            ?.map((item) => item.message)
            ?.join('、');
          if (errorText) {
            return Promise.reject(
              new Error(
                `第${validateResult?.rowNo}行校验未通过（${errorText}）`,
              ),
            );
          }
        }
      }

      return Promise.resolve();
    },
    [hasChildren, getRules, validateItem],
  );

  return {
    onSchemaValidate,
  };
};
