import { useEffect, useMemo, useState } from 'react';
import { useCustomTemplateContext } from '../../context/PageContext';
import { ControlType } from '../../../constants';
import type { ControlInfo, ControlStyle } from '../../../types';
import { useUpdateTableColumn } from '../../hooks/useUpdateTableColumn';

export const useBasicInfoArea = () => {
  const {
    currentId,
    controlList,
    setCurrentId,
    onAttributeChange,
    onDeleteControl,
  } = useCustomTemplateContext();
  const [textAreaVal, setTextAreaVal] = useState('');

  const { batchCalcColumnWidth } = useUpdateTableColumn();

  const currentControlInfo = useMemo(() => {
    return controlList.find((item) => item.id === currentId);
  }, [controlList, currentId]);

  const {
    type,
    id,
    label = '',
    style = {},
  } = (currentControlInfo as ControlInfo) ?? {};

  useEffect(() => {
    label && setTextAreaVal(label);
  }, [label]);

  /**控件样式改变 */
  const handleStyleChange = (obj: ControlStyle) => {
    let result = {};

    if (type === ControlType.Table) {
      /**table总宽度改变 */
      if ('width' in obj) {
        result = handleTableWidthChange(obj.width);
      } else {
        result = handleTableStyleChange(obj);
      }
    }

    const info = {
      ...currentControlInfo,
      style: { ...style, ...obj },
      ...result,
    } as ControlInfo;
    onAttributeChange(id, info);
  };

  /**删除控件 */
  const handleDelete = () => {
    onDeleteControl(id);
  };

  /**自定义文本textArea改变 */
  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTextAreaVal(e.target.value);
  };

  /**修改自定义文本 */
  const handleUpdateCustomText = () => {
    const info = {
      ...currentControlInfo,
      label: textAreaVal,
    } as ControlInfo;
    onAttributeChange(id, info);
    setCurrentId(undefined);
  };

  const handleSave = () => {
    if (type === ControlType.CustomText) {
      handleUpdateCustomText();
    }

    setCurrentId(undefined);
  };

  const batchUpdateColumnStyle = (list: ControlInfo[], obj: ControlStyle) => {
    return list?.map((item) => {
      return {
        ...item,
        style: {
          ...item.style,
          ...obj,
        },
      };
    });
  };

  /**更新表格样式 */
  const handleTableStyleChange = (obj: ControlStyle) => {
    let result = {};
    const { header, body } = currentControlInfo || {};
    if (header?.length && body?.length) {
      result = {
        header: batchUpdateColumnStyle(header, obj),
        body: batchUpdateColumnStyle(body, obj),
      };
    }
    return result;
  };

  /**table总宽度改变 */
  const handleTableWidthChange = (tableWidth: number) => {
    let result = {};
    const { style = {}, header = [], body = [] } = currentControlInfo || {};
    const { width: preTableWidth } = style as ControlStyle;
    result = {
      header: batchCalcColumnWidth({
        columns: header,
        preTableWidth,
        tableWidth,
      }),
      body: batchCalcColumnWidth({
        columns: body,
        preTableWidth,
        tableWidth,
      }),
    };
    return result;
  };

  return {
    currentControlInfo,
    textAreaVal,
    handleStyleChange,
    handleDelete,
    handleTextAreaChange,
    handleUpdateCustomText,
    handleSave,
  };
};
