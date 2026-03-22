import { useCallback } from 'react';
import { correctNumPrecision, retainNumberFourDecimal } from '@slt/base-utils';
import type { ControlInfo, BasicFieldDTO } from '../../types';
import { defaultColumnHeight, defaultColumnWidthRatio } from '../../constants';

/**table增加/删除列、计算列宽 */
export const useUpdateTableColumn = () => {
  /**重算表格列宽 */
  const batchCalcColumnWidth = useCallback(
    (obj: {
      columns: ControlInfo[];
      preTableWidth: number;
      tableWidth: number;
    }) => {
      const { columns, preTableWidth, tableWidth } = obj;
      return columns?.map((item) => {
        const { width } = item.style;
        const ratio = correctNumPrecision(width / preTableWidth);
        const newWidth = retainNumberFourDecimal(tableWidth * ratio);
        return {
          ...item,
          style: {
            ...item.style,
            width: newWidth,
          },
        };
      });
    },
    [],
  );

  /**添加列 */
  const onAddColumn = useCallback(
    (obj: BasicFieldDTO, tableControl: ControlInfo) => {
      const { style, header = [], body = [] } = tableControl || {};
      const { width: tableWidth } = style;

      const newColumnWidth = retainNumberFourDecimal(
        Number(tableWidth) * defaultColumnWidthRatio,
      );

      const restTableWidth = retainNumberFourDecimal(
        Number(tableWidth) - newColumnWidth,
      );

      const newHeader = batchCalcColumnWidth({
        columns: header,
        preTableWidth: tableWidth,
        tableWidth: restTableWidth,
      });

      const newBody = batchCalcColumnWidth({
        columns: body,
        preTableWidth: tableWidth,
        tableWidth: restTableWidth,
      });

      const currentStyle = newHeader?.[0]?.style || {};
      const addColumn = {
        ...obj,
        style: {
          ...currentStyle,
          textAlign: 'center',
          width: newColumnWidth,
          height: defaultColumnHeight,
        },
      };

      return {
        ...tableControl,
        header: [...newHeader, addColumn],
        body: [...newBody, addColumn],
      } as ControlInfo;
    },
    [batchCalcColumnWidth],
  );

  /**删除列 */
  const onDelColumn = useCallback(
    (obj: BasicFieldDTO, tableControl: ControlInfo) => {
      const { style, header = [], body = [] } = tableControl || {};
      const { width: tableWidth } = style || {};

      const delColumn = header?.find((item) => item.value === obj.value);
      const restTableWidth = retainNumberFourDecimal(
        tableWidth - Number(delColumn?.style?.width || 0),
      );

      const newHeader = batchCalcColumnWidth({
        columns: header?.filter((item) => item.value !== obj.value),
        preTableWidth: restTableWidth,
        tableWidth,
      });

      const newBody = batchCalcColumnWidth({
        columns: body?.filter((item) => item.value !== obj.value),
        preTableWidth: restTableWidth,
        tableWidth,
      });

      return {
        ...tableControl,
        header: newHeader,
        body: newBody,
      } as ControlInfo;
    },
    [batchCalcColumnWidth],
  );

  return {
    onAddColumn,
    onDelColumn,
    batchCalcColumnWidth,
  };
};
