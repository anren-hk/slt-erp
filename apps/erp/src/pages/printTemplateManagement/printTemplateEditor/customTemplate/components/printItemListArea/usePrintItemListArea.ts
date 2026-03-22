import { useCallback, useState } from 'react';
import { v4 } from 'uuid';
import { msgWarn } from '@slt/base-ui';
import { useCustomTemplateContext } from '../../context/PageContext';
import {
  ControlType,
  defaultColumnHeight,
  defaultOtherStyle,
  defaultStyle,
  defaultTableWidth,
} from '../../../constants';
import { useUpdateTableColumn } from '../../hooks/useUpdateTableColumn';
import type { BasicFieldDTO, ControlInfo } from '../../../types';

export const usePrintItemListArea = () => {
  const [inputVal, setInputVal] = useState('');
  const {
    templateFieldInfo,
    templateInfo,
    controlList,
    setCurrentId,
    onAddControl,
    onAttributeChange,
  } = useCustomTemplateContext();

  const { onAddColumn, onDelColumn } = useUpdateTableColumn();

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value.trim());
  };

  /**添加自定义文本 */
  const onPressEnter = () => {
    if (inputVal) {
      const id = v4();
      onAddControl({
        type: ControlType.CustomText,
        id,
        label: inputVal,
        value: 'customText',
        style: defaultStyle,
      });
      setCurrentId(id);
    }

    setInputVal('');
  };

  /**添加打印项控件 */
  const onSelectedPrintItem = (obj: BasicFieldDTO) => {
    const id = v4();
    const params = {
      ...obj,
      id,
      type: ControlType.Basic,
      style: defaultStyle,
    };
    onAddControl(params);
    setCurrentId(id);
  };

  /**当前打印项是否被添加过*/
  const checkPrintItemIsAdded = (obj: BasicFieldDTO) => {
    const { label, value } = obj;
    const result = controlList.find(
      (item) => item.value === value || item.label === label,
    );
    return !!result;
  };

  /**======表格控件逻辑====== */
  /**添加表格控件 */
  const handleAddTableControl = useCallback(
    (obj: BasicFieldDTO) => {
      const tableWidth = templateInfo?.customWidth || defaultTableWidth;
      const id = v4();
      const columnsList = [
        {
          ...obj,
          style: {
            ...defaultOtherStyle,
            width: tableWidth,
            height: defaultColumnHeight,
            textAlign: 'center',
          },
        },
      ];

      const params = {
        type: ControlType.Table,
        id,
        label: '表格',
        value: 'table',
        style: {
          width: tableWidth,
          height: defaultColumnHeight,
          left: 0,
          top: 0,
        },
        header: columnsList,
        body: columnsList,
      } as ControlInfo;
      onAddControl(params);
      setCurrentId(id);
    },
    [onAddControl, setCurrentId, templateInfo?.customWidth],
  );

  /**添加/删除表格列 */
  const onClickTableColumnsItem = useCallback(
    (obj: BasicFieldDTO) => {
      /**是否已存在表格控件 */
      const tableControl = controlList?.find(
        (item) => item.type === ControlType.Table,
      );
      if (tableControl) {
        const { id, header = [] } = tableControl || {};
        const hasColumn = header?.find((item) => item.value === obj.value);

        if (hasColumn) {
          if (header?.length > 1) {
            /**删除列-至少保留一列*/
            const result = onDelColumn(obj, tableControl);
            onAttributeChange(id, result);
          } else {
            msgWarn('表格至少保留一列字段');
          }
        } else {
          /**新增列 */
          const result = onAddColumn(obj, tableControl);
          onAttributeChange(id, result);
        }
      } else {
        /**新增表格控件 */
        handleAddTableControl(obj);
      }
    },
    [
      controlList,
      handleAddTableControl,
      onAddColumn,
      onAttributeChange,
      onDelColumn,
    ],
  );

  /**当前表格列是否被添加过*/
  const checkTableColumnsIsAdded = useCallback(
    (value?: string) => {
      const tableControl = controlList?.find(
        (item) => item.type === ControlType.Table,
      );
      if (tableControl) {
        return !!tableControl?.header?.find((item) => item.value === value);
      }
      return false;
    },
    [controlList],
  );

  return {
    inputVal,
    templateFieldInfo,
    setCurrentId,
    onAddControl,
    onInputChange,
    onPressEnter,
    onSelectedPrintItem,
    checkPrintItemIsAdded,
    onClickTableColumnsItem,
    checkTableColumnsIsAdded,
  };
};
