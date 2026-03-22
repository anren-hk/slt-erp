import type { DraggableData, Position, ResizableDelta } from 'react-rnd';
import { onPxToMm } from '@/utils/fnUtils';
import { useLogisticsTemplateContext } from '../../../../context/PageContext';
import type { ControlInfo } from '@/pages/printTemplateManagement/printTemplateEditor/types';

type Props = {
  controlInfo: ControlInfo;
};

/**处理控件激活、位置、尺寸改变*/
export const useControlElement = (props: Props) => {
  const { controlInfo } = props;
  const { id } = controlInfo ?? {};

  const { currentId, setCurrentId, onAttributeChange } =
    useLogisticsTemplateContext();

  const isActive = currentId === id;

  /**激活当前控件 */
  const handleActiveControl = () => {
    setCurrentId(id);
  };

  //拖拽位置
  const handleDragStop = (e: any, pos: DraggableData) => {
    const info = {
      ...controlInfo,
      style: {
        ...controlInfo.style,
        left: onPxToMm(pos.x),
        top: onPxToMm(pos.y),
      },
    };
    onAttributeChange(id, info);
  };

  //拖拽尺寸
  const handleResizeStop = (
    e: MouseEvent | TouchEvent,
    direction: any,
    element: HTMLElement,
    delta: ResizableDelta,
    pos: Position,
  ) => {
    const width = Number(element.style.width.replace('px', ''));
    const height = Number(element.style.height.replace('px', ''));
    const info = {
      ...controlInfo,
      style: {
        ...controlInfo.style,
        width: onPxToMm(width),
        height: onPxToMm(height),
        left: onPxToMm(pos.x),
        top: onPxToMm(pos.y),
      },
    };
    onAttributeChange(id, info);
  };

  return {
    isActive,
    handleActiveControl,
    handleDragStop,
    handleResizeStop,
  };
};
