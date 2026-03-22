import type { CommonRecord } from '@slt/base-utils';
import type { EditableTableColumnType } from './types';
import { Typography, Flex } from 'antd';
import { BatchModify } from '../batchModify/BatchModify';
import { inputNumberProps } from '../form/configForm/constants';

/** 通过valueType获取批量修改列表值组件的inputNumber的props */
const getBatchModifyFieldProps = (valueType?: string) => {
  switch (valueType) {
    case 'inputNumberPrice':
      return inputNumberProps.price;
    case 'inputNumberUnitPrice':
      return inputNumberProps.unitPrice;
    case 'inputNumberInt':
      return inputNumberProps.int;
    case 'inputNumberWeight':
      return inputNumberProps.weight;
    default:
      return {};
  }
};

/**
 * 处理 fieldProps 中的 scene 属性，将其转换为 precision 和 step
 *
 * 使用原因如下：
 * 1. InputNumberWithAuth 组件支持 scene 属性（如 scene: 'price'），用于快速配置 precision 和 step
 * 2. 但批量修改框使用的是普通的 InputNumber 组件，不支持 scene 属性，InputNumberWithAuth和InputNumber公用一个fieldProps
 * 3. 为了保持配置的一致性，在 columns 中配置 scene: 'price' 时，批量修改框也需要相同的 precision 和 step
 *
 * @param fieldProps - 列的 fieldProps 配置，可能包含 scene 属性
 * @returns 处理后的 fieldProps，scene 已转换为 precision 和 step
 */
const processSceneProps = (fieldProps?: CommonRecord) => {
  // 如果没有 scene 属性，直接返回原配置
  if (!fieldProps?.scene) {
    return fieldProps || {};
  }

  // 解构出 scene 属性，restProps 包含其他所有属性（如 min、max 等）
  const { scene, ...restProps } = fieldProps;

  // 根据 scene 值获取对应的 precision 和 step 配置
  let sceneConfig: CommonRecord = {};
  if (scene === 'price') {
    // 金额场景：保留2位小数，步进0.01
    sceneConfig = inputNumberProps.price;
  } else if (scene === 'unitPrice') {
    // 单价场景：保留4位小数，步进0.0001
    sceneConfig = inputNumberProps.unitPrice;
  }
  // 如果 scene 是其他值，sceneConfig 保持为空对象，不会添加任何配置

  // 合并配置：
  // 1. 先展开 restProps（保留原有的 min、max 等属性）
  // 2. 再展开 sceneConfig（添加 precision 和 step，如果 restProps 中有同名属性会被覆盖）
  // 3. 移除 scene 属性（因为普通 InputNumber 不支持）
  return {
    ...restProps,
    ...sceneConfig, // sceneConfig 放在后面，确保 precision 和 step 生效
  };
};

/** 更新原始列配置 */
export const updateTableColumns = <DataType extends CommonRecord>(props: {
  originalColumns: Array<EditableTableColumnType<DataType>>;
  onBatchModifyColumn: (key: string, value?: number) => void;
}): Array<EditableTableColumnType<DataType>> => {
  const { originalColumns, onBatchModifyColumn } = props;

  const addOnCellToLeafColumns = (
    columns: Array<EditableTableColumnType<DataType>>,
  ): Array<EditableTableColumnType<DataType>> => {
    return columns.map((col): EditableTableColumnType<DataType> => {
      const {
        key,
        fieldProps,
        tooltips: propsTooltips,
        batchModify,
        titleRender: propsTitleRender,
        valueType,
      } = col;

      const titleRender = (
        title: EditableTableColumnType<DataType>['title'],
      ) => {
        const titleContent = propsTitleRender
          ? propsTitleRender(title ?? '')
          : title;

        return batchModify ? (
          <BatchModify
            fieldProps={{
              ...getBatchModifyFieldProps(valueType),
              ...processSceneProps(fieldProps),
            }}
            tooltip={propsTooltips}
            handleSubmit={(value) => onBatchModifyColumn(key, value)}
          >
            {titleContent}
          </BatchModify>
        ) : (
          titleContent
        );
      };

      const tooltips = batchModify ? undefined : propsTooltips;

      if (col.children) {
        return {
          ...col,
          children: addOnCellToLeafColumns(col.children),
          tooltips,
          titleRender,
        };
      } else {
        // 自定义的 onCell
        const definedOnCell = col.onCell;

        return {
          ...col,
          tooltips,
          titleRender,
          onCell: (record: DataType, index): CommonRecord => {
            const defaultCellProps = {
              column: { ...col },
              record,
              index,
            };

            if (typeof definedOnCell === 'function') {
              const userCellProps = definedOnCell(record, index);

              return {
                ...defaultCellProps,
                ...userCellProps,
              };
            }

            return defaultCellProps;
          },
        };
      }
    });
  };

  return addOnCellToLeafColumns(originalColumns);
};

/** 处理有必填选项时列title的形式 */
export const handleRequiredTitle = <DataType extends CommonRecord>(
  columns: Array<EditableTableColumnType<DataType>>,
) => {
  return columns.map((col) => {
    const { formItemProps, children } = col;
    const itemProps =
      typeof formItemProps === 'function' ? formItemProps() : formItemProps;
    const { rules, isRequired } = itemProps || {};

    // 遍历rules数组，如果存在required为true的规则，则将title设置为红色
    if (rules?.some((rule: CommonRecord) => rule?.required) || isRequired) {
      return {
        titleRender: (text: string | React.ReactNode) => {
          if (Object.prototype.toString.call(text) === '[object Object]') {
            return (
              <Flex>
                <Typography.Text strong className="required_col" />
                {text}
              </Flex>
            );
          }
          return (
            <Typography.Text strong className="required_col">
              {text}
            </Typography.Text>
          );
        },
        ...col,
      } as unknown as EditableTableColumnType<DataType>;
    } else {
      if (children) {
        col.children = handleRequiredTitle(children);
      }
      return col;
    }
  });
};
