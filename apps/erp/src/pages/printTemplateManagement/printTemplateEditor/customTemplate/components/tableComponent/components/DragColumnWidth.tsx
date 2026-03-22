import { useCallback, useEffect, useRef } from 'react';
import { createStyles } from 'antd-style';
import { onMmToPx } from '@/utils/fnUtils';
import { Flex } from '@slt/base-ui';
import type { ControlInfo } from '@/pages/printTemplateManagement/printTemplateEditor/types';

type Props = {
  columns: ControlInfo[];
  /**改变列宽 */
  onColumnWidthChange?: (index: number, width: number) => void;
};

export const DragColumnWidth = (props: Props) => {
  const { columns, onColumnWidthChange } = props;
  const currentIdxRef = useRef(0);
  const currentRef = useRef();

  const { styles } = useStyles();

  // const onMouseMove = useCallback(
  //   (e) => {
  //     const preX = currentRef?.current?.clientX;
  //     const nextX = e.clientX;
  //     console.log('sss', nextX - preX);

  //     onColumnWidthChange?.(currentIdxRef?.current, nextX - preX);
  //   },
  //   [onColumnWidthChange],
  // );

  // const onMouseUp = useCallback(() => {
  //   document.removeEventListener('mousemove', onMouseMove);
  //   document.removeEventListener('mouseup', onMouseUp);
  // }, [onMouseMove]);

  // useEffect(() => {
  //   document.addEventListener('mousemove', onMouseMove);
  //   document.addEventListener('mouseup', onMouseUp);

  //   return () => {
  //     document.removeEventListener('mousemove', onMouseMove);
  //     document.removeEventListener('mouseup', onMouseUp);
  //   };
  // }, []);

  const handleMouseDown = (
    idx: number,
    e: React.MouseEvent<HTMLDivElement>,
  ) => {
    const preX = e.clientX;

    const onMouseMove = (e: MouseEvent) => {
      const nextX = e.clientX;
      onColumnWidthChange?.(idx, nextX - preX);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <Flex className="h-[24px]">
      {columns?.map((item, idx) => {
        const { style, value } = item;
        const width = onMmToPx(style.width);

        return (
          <div
            key={value}
            style={{
              position: 'relative',
              width,
            }}
          >
            {idx !== columns?.length - 1 ? (
              <div
                className={styles.drag_item}
                style={{
                  left: width,
                }}
                onMouseDown={(e) => {
                  handleMouseDown(idx, e);
                }}
              />
            ) : null}
          </div>
        );
      })}
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => {
  return {
    drag_item: css`
      position: absolute;
      width: 8px;
      height: 16px;
      border-right: 8px solid #1890ff;
      box-sizing: border-box;
      cursor: col-resize;
      transform: translateX(-4px);
      z-index: 10;
      &::after {
        content: '';
        position: absolute;
        bottom: -5px;
        right: -8px;
        border-top: 5px solid #1890ff;
        border-left: 4px solid transparent;
        border-right: 4px solid transparent;
      }
    `,
  };
});
