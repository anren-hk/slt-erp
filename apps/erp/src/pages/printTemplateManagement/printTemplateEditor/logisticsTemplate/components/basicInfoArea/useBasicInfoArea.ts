import { useEffect, useState } from 'react';
import { useLogisticsTemplateContext } from '../../context/PageContext';
import { ControlType } from '../../../constants';
import type { ControlInfo, ControlStyle } from '../../../types';

export const useBasicInfoArea = () => {
  const {
    currentId,
    controlList,
    setCurrentId,
    onAttributeChange,
    onDeleteControl,
  } = useLogisticsTemplateContext();
  const [textAreaVal, setTextAreaVal] = useState('');

  const currentControlInfo = controlList.find((item) => item.id === currentId);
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
    const info = {
      ...currentControlInfo,
      style: { ...style, ...obj },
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
