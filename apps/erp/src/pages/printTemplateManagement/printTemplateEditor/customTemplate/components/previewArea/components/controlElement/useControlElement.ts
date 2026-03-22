import type { DraggableData, Position, ResizableDelta } from 'react-rnd';
import { onPxToMm } from '@/utils/fnUtils';
import { useCustomTemplateContext } from '../../../../context/PageContext';
import { useUpdateTableColumn } from '../../../../hooks/useUpdateTableColumn';
import type { ControlInfo } from '@/pages/printTemplateManagement/printTemplateEditor/types';
import { ControlType } from '@/pages/printTemplateManagement/printTemplateEditor/constants';

type Props = {
  controlInfo: ControlInfo;
};

/**处理控件激活、位置、尺寸改变*/
export const useControlElement = (props: Props) => {
  const { controlInfo } = props;
  const { id, type } = controlInfo ?? {};

  const { currentId, setCurrentId, onAttributeChange } =
    useCustomTemplateContext();

  const { batchCalcColumnWidth } = useUpdateTableColumn();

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
        ...controlInfo?.style,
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
    const newWidth = onPxToMm(width);
    let result = {};

    /**table总宽度改变 */
    if (type === ControlType.Table) {
      result = handleTableWidthChange(newWidth);
    }

    const info = {
      ...controlInfo,
      style: {
        ...controlInfo?.style,
        width: newWidth,
        height: onPxToMm(height),
        left: onPxToMm(pos.x),
        top: onPxToMm(pos.y),
      },
      ...result,
    };
    onAttributeChange(id, info);
  };

  /**table总宽度改变 */
  const handleTableWidthChange = (tableWidth: number) => {
    let result = {};
    const { style, header = [], body = [] } = controlInfo || {};
    const { width: preTableWidth } = style;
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
    isActive,
    handleActiveControl,
    handleDragStop,
    handleResizeStop,
  };
};
