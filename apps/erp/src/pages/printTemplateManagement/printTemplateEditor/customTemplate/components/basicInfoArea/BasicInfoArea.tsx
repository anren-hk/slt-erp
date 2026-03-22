import { useMemo } from 'react';
import { useBasicInfoArea } from './useBasicInfoArea';
import { CommonBasicInfoArea } from '../../../components/CommonBasicInfoArea';

/**右侧控件属性区域 */
export const BasicInfoArea = () => {
  const {
    currentControlInfo,
    textAreaVal,
    handleStyleChange,
    handleDelete,
    handleTextAreaChange,
    handleSave,
  } = useBasicInfoArea();

  const CommonBasicInfoAreaProps = useMemo(() => {
    return {
      currentControlInfo,
      textAreaVal,
      handleStyleChange,
      handleDelete,
      handleTextAreaChange,
      handleSave,
    };
  }, [
    currentControlInfo,
    handleDelete,
    handleSave,
    handleStyleChange,
    handleTextAreaChange,
    textAreaVal,
  ]);

  return <CommonBasicInfoArea {...CommonBasicInfoAreaProps} />;
};
