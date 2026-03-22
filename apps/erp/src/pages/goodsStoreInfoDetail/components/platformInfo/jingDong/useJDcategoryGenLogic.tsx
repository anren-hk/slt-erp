import type { FormItemConfigDTO } from '@slt/base-ui';
import { JDCategoryAttributeType, JDCategoryInputType } from '@slt/services';
import type {
  JDCategoryAttribute,
  JDCategoryAttributeValue,
} from '@slt/services';
import { useCallback, useState } from 'react';
import { formatSalesConfig } from './utils';

export enum ValueTypeEnum {
  下拉 = 'select',
  输入 = 'input',
  数值 = 'inputNumber',
  日期 = 'datePicker',
}

const useJDcategoryGenLogic = () => {
  const [salesConfig, setSalesConfig] =
    useState<{ id: string; name: string; isImg?: boolean }[]>();
  const [categoryConfig, setCategoryConfig] = useState<JDCategoryAttribute[]>(
    [],
  );

  /**
   * @description 根据属性值列表创建 ConfigForm 需要的 valueEnum (Map 格式)
   * @param values - 符合 JDCategoryAttributeValue[] 类型的属性值列表
   * @returns 适用于 ConfigForm 的 valueEnum Map<number, string>
   */
  const createValueEnum = (
    values: JDCategoryAttributeValue[],
  ): Map<number, string> => {
    const valueEnum = new Map<number, string>();
    if (values && values.length > 0) {
      values
        .sort((a, b) => a.orderSort - b.orderSort)
        .forEach((val) => {
          // 使用属性值ID (number) 作为 key, 名称作为 value
          valueEnum.set(val.id, val.name);
        });
    }
    return valueEnum;
  };

  /**
   * @description 将单个 JDCategoryAttribute 映射为 FormItemConfigDTO
   * @param attr - 单个符合 JDCategoryAttribute 类型的属性对象
   * @returns 映射后的 FormItemConfigDTO 对象，如果无法处理则返回 null
   */
  const mapAttributeToFormItem = useCallback(
    (attr: JDCategoryAttribute): FormItemConfigDTO | null => {
      // 基本检查，确保 attr 和 inputType 有效
      if (!attr || typeof attr.inputType !== 'number') {
        console.warn(
          '输入数据不符合 JDCategoryAttribute 结构或 inputType 无效:',
          attr,
        );
        return null;
      }

      // 基础表单项配置
      const baseItem: FormItemConfigDTO = {
        key: attr.id.toString(),
        formItemProps: {
          name: ['catProp', attr.id.toString()],
          label: attr.name,
          required: attr.isRequired,
          rules: attr.isRequired
            ? [
                {
                  required: true,
                  message: `${attr.name}必填`,
                },
              ]
            : [],
        },
      };

      let valueEnum: Map<number, string> | undefined;
      const fieldProps: Record<string, any> = {};
      const formItemProps: Record<string, any> = {};
      let maxLengthFeature;
      let xzdateFeature;
      let xzdate4Feature;
      let xzdate7Feature;
      let xznumFeature;
      let hasAttrValueList;
      // 根据 JDCategoryInputType映射
      switch (attr.inputType) {
        case JDCategoryInputType.单选:
          baseItem.type = ValueTypeEnum.下拉;
          fieldProps.showSearch = true;
          fieldProps.allowClear = true;
          valueEnum = createValueEnum(attr.attrValueList);
          break;
        /***
         * 多选
         * features中是否包含key为inputPercent代表百分比，
         * 那么发品入参示例参考：材质属性，multiCateProps：[{”attrId”：”9772”,”attrValues”：[”709845”,”709860”],”expands”：[”92”,”8”],”units”：[”%”,”%”]}]
         * 没处理这个
         */
        case JDCategoryInputType.多选:
          // baseItem.type = ValueTypeEnum.下拉;
          /***如果需要进一步查询则需要一下代码 */
          baseItem.type = ValueTypeEnum.下拉;
          fieldProps.mode = 'multiple';
          fieldProps.showSearch = true;
          fieldProps.allowClear = true;
          valueEnum = createValueEnum(attr.attrValueList);
          break;
        case JDCategoryInputType.单行文本:
          baseItem.type = ValueTypeEnum.输入;
          // 处理最大长度,京东常见QA之类目属性输入方式解析之文本有说明
          /***
           * 感觉多行应该也会有么？..
           * 按照文本模式解析，自定义内容
           * 同时可能会根据输入类型做转换（inputType=4、5、6、7、8、9类型会转成3）
           * features返回其他的输入约束条件：
           * xzstr：字符串并限制最大长度
           * xzdate4：自定义年份，会校验格式
           * 自定义月份，会校验格式
           * 自定义日，会校验格式
           * xznum：自定义数字 没整，直接就是字符串只不过会校验长度
           * xzns：可输入字符+数字 没整，直接就是字符串只不过会校验长度
           * xzchi：可输入汉字 没整，直接就是字符串只不过会校验长度
           *
           */
          // 京东的单行文本输入框，如果输入框有输入限制，则需要根据输入限制进行处理
          maxLengthFeature = attr.features.find((f) => f.key === 'xzstr');

          // 自定义年份
          xzdate4Feature = attr.features.find((f) => f.key.includes('xzdate4'));

          // 自定义月份
          xzdate7Feature = attr.features.find((f) => f.key.includes('xzdate7'));

          // 自定义日
          xzdateFeature = attr.features.find((f) => f.key.includes('xzdate'));

          /**
           * xznum
           */
          xznumFeature = attr.features.find((f) => f.key === 'xznum');

          if (xznumFeature) {
            baseItem.type = ValueTypeEnum.数值;
          }
          if (maxLengthFeature?.fvalue) {
            fieldProps.maxLength = parseInt(maxLengthFeature.fvalue, 10);
            fieldProps.showCount = true;
            formItemProps.rules = [
              {
                max: parseInt(maxLengthFeature.fvalue, 10),
                message: `输入内容不能超过${parseInt(maxLengthFeature.fvalue, 10)}个字符`,
              },
            ];
          }

          if (xzdateFeature?.fvalue) {
            baseItem.type = ValueTypeEnum.日期;
            fieldProps.allowClear = true;
          }

          if (xzdate7Feature?.fvalue) {
            baseItem.type = ValueTypeEnum.日期;
            fieldProps.allowClear = true;
            fieldProps.picker = 'month';
          }

          if (xzdate4Feature?.fvalue) {
            baseItem.type = ValueTypeEnum.日期;
            fieldProps.allowClear = true;
            fieldProps.picker = 'year';
          }

          break;
        case JDCategoryInputType.时间选择器:
          baseItem.type = ValueTypeEnum.日期;
          fieldProps.showTime = true;
          fieldProps.allowClear = true;
          break;
        default:
          baseItem.type = ValueTypeEnum.输入; // 默认回退到输入框
          console.warn(
            `未处理的 JDCategoryInputType: ${attr.inputType} (属性: ${attr.name}, ID: ${attr.id})`,
          );
          break;
      }

      // 转换为 ConfigForm 需要的格式
      if (valueEnum && valueEnum.size > 0) {
        const options: Array<{ label: string; value: number }> = [];
        valueEnum.forEach((name, id) => {
          options.push({
            label: name,
            value: id,
          });
        });
        fieldProps.options = options;
      }

      if (Object.keys(fieldProps).length > 0) {
        baseItem.fieldProps = fieldProps;
      }
      if (Object.keys(formItemProps).length > 0) {
        baseItem.formItemProps = {
          ...baseItem.formItemProps,
          ...formItemProps,
          rules: baseItem?.formItemProps?.rules?.concat(
            formItemProps?.rules ?? [],
          ),
        };
      }

      // 处理表单项 tooltip
      const tooltipFeature = attr.features.find(
        (f) => f.key === 'tooltip' || f.key === 'tip',
      );
      if (tooltipFeature) {
        baseItem.formItemProps = {
          ...baseItem.formItemProps,
          tooltip: tooltipFeature.cn || tooltipFeature.fvalue,
        };
      }

      // 处理列布局
      baseItem.colProps = {
        span: 12, // 默认两列布局
      };

      return baseItem;
    },
    [],
  );

  /**
   * @description 根据符合 JDCategoryAttribute[] 结构的数据生成 ConfigForm 配置。
   * @param schemaData - 符合 JDCategoryAttribute[] 类型定义的属性数组
   * @returns FormItemConfigDTO[]
   */
  const getJDCategoryGenLogic = useCallback(
    (schemaData: JDCategoryAttribute[] | undefined): FormItemConfigDTO[] => {
      const formConfig = (): FormItemConfigDTO[] => {
        if (!schemaData || schemaData.length === 0) {
          return [];
        }

        const categoryConfig = schemaData.filter(
          (attr) => attr.attributeType !== JDCategoryAttributeType.SALES,
        );

        setCategoryConfig(categoryConfig);

        setSalesConfig(formatSalesConfig(schemaData));
        // 映射，并过滤掉无法处理的item
        const mappedItems = categoryConfig
          .map(mapAttributeToFormItem)
          .filter((item): item is FormItemConfigDTO => item !== null);

        // 根据原始数据中的排序字段对表单项进行排序
        return mappedItems.sort((a, b) => {
          const itemAKey = a.key?.toString() || '';
          const itemBKey = b.key?.toString() || '';
          const sortA =
            categoryConfig.find((attr) => attr.id.toString() === itemAKey)
              ?.orderSort ?? Infinity;
          const sortB =
            categoryConfig.find((attr) => attr.id.toString() === itemBKey)
              ?.orderSort ?? Infinity;
          return sortA - sortB;
        });
      };

      return formConfig();
    },
    [mapAttributeToFormItem],
  );

  return {
    getJDCategoryGenLogic,
    categoryConfig,
    salesConfig,
  };
};

export default useJDcategoryGenLogic;
