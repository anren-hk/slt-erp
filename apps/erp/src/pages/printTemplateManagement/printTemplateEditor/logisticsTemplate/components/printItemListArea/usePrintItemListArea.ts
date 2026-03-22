import { useState } from 'react';
import { v4 } from 'uuid';
import { useLogisticsTemplateContext } from '../../context/PageContext';
import { ControlType, defaultStyle } from '../../../constants';
import type { BasicFieldDTO } from '../../../types';

export const usePrintItemListArea = () => {
  const [inputVal, setInputVal] = useState('');
  const {
    goodsGroupInfo,
    templateFieldInfo,
    controlList,
    setCurrentId,
    onAddControl,
  } = useLogisticsTemplateContext();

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
  const onSelectedPrintItem = (
    obj: BasicFieldDTO & {
      type: ControlType;
    },
  ) => {
    const { type } = obj;
    const id = v4();

    //组合控件默认宽高加大
    const style =
      type === ControlType.Group
        ? { ...defaultStyle, width: 50, height: 10 }
        : defaultStyle;

    const params = {
      ...obj,
      id,
      style,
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

  return {
    inputVal,
    templateFieldInfo,
    goodsGroupInfo,
    setCurrentId,
    onAddControl,
    onInputChange,
    onPressEnter,
    onSelectedPrintItem,
    checkPrintItemIsAdded,
  };
};
