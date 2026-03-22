import type React from 'react';
import { Rnd } from 'react-rnd';
import clsx from 'clsx';
import { createStyles } from 'antd-style';
import { onMmToPx } from '@/utils/fnUtils';
import { useControlElement } from './useControlElement';
import { TableComponent } from '../../../tableComponent/TableComponent';
import type { ControlInfo } from '@/pages/printTemplateManagement/printTemplateEditor/types';
import { ControlType } from '@/pages/printTemplateManagement/printTemplateEditor/constants';

type Props = {
  controlInfo: ControlInfo;
};

/**渲染控件元素 */
export const ControlElement = (props: Props) => {
  const { controlInfo } = props;
  const { id, type, label } = controlInfo ?? {};
  const {
    width,
    height,
    left,
    top,
    opacity = 1,
    fontSize = 10,
    ...restStyle
  } = controlInfo?.style ?? {};

  const { styles } = useStyles();
  const { isActive, handleActiveControl, handleDragStop, handleResizeStop } =
    useControlElement({
      controlInfo,
    });

  /**图片控件 */
  const renderPicture = () => {
    return (
      <div
        className="h-full bg-cover"
        style={{
          background: `url(${label}) no-repeat`,
          backgroundSize: 'cover',
        }}
      />
    );
  };

  const renderContent = () => {
    switch (type) {
      case ControlType.Picture:
        return renderPicture();
      case ControlType.Table:
        return <TableComponent controlInfo={controlInfo} />;
      default:
        return label;
    }
  };

  const extraClass = isActive
    ? `${styles.rnd_content} ${type !== ControlType.Table ? 'bg-[#e8f3fc]' : null} !border-solid border-[#1890ff] z-10`
    : '';

  return (
    <Rnd
      className={clsx('border border-dashed', extraClass)}
      resizeHandleClasses={{
        bottomLeft: 'resize_dot',
        bottomRight: 'resize_dot',
        topLeft: 'resize_dot',
        topRight: 'resize_dot',
      }}
      bounds="parent"
      id={id}
      style={{ ...restStyle, fontSize: fontSize + 'pt' } as React.CSSProperties}
      size={{ width: onMmToPx(width), height: onMmToPx(height) }}
      position={{ x: onMmToPx(left), y: onMmToPx(top) }}
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      onClick={handleActiveControl}
    >
      <div className="h-full overflow-hidden" style={{ opacity }}>
        {renderContent()}
      </div>
    </Rnd>
  );
};

const useStyles = createStyles(({ css }) => {
  return {
    rnd_content: css`
      .resize_dot {
        display: flex;
        align-items: center;
        justify-content: center;

        &::after {
          display: block;
          width: 4px;
          height: 4px;
          background: #fff;
          outline: 1px solid #1890ff;
          content: '';
        }
      }
    `,
  };
});
