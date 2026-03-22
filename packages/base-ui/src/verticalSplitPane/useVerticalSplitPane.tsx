import type { CSSProperties } from 'react';
import { useCallback, useMemo, useState } from 'react';
import type { SplitPaneProps } from 'react-split-pane';
import { useStyles } from './styles';

const PANE_MIN_SIZE = 170;
const PANE_MAX_SIZE = 380;
const PANE_DEFAULT_SIZE = 250;

const resizerStyle: CSSProperties = {
  background: '#f5f5f5',
  width: '2px',
  cursor: 'col-resize',
  height: '100%',
  boxSizing: 'border-box',
};

type Props = SplitPaneProps;

export const useVerticalSplitPane = (props?: Props) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);

  /** 用于SplitPane组件的子组件使用, 需要放在直接子组件下 */
  const draggingPanelStyle = useMemo(() => {
    return isDragging ? 'pointer-events-none' : 'pointer-events-auto';
  }, [isDragging]);

  const onDragStarted = useCallback(() => {
    setIsDragging(true);
  }, []);

  const onDragFinished = useCallback(() => {
    setIsDragging(false);
  }, []);

  const { styles } = useStyles();

  const splitPaneConfig: SplitPaneProps = {
    onDragStarted,
    onDragFinished,
    split: 'vertical',
    minSize: PANE_MIN_SIZE,
    maxSize: PANE_MAX_SIZE,
    defaultSize: PANE_DEFAULT_SIZE,
    resizerStyle: resizerStyle,
    style: { position: 'inherit' },
    className: styles.paneContainer,
    ...props,
  };

  const { minSize, maxSize } = splitPaneConfig;

  if (minSize && minSize === maxSize && splitPaneConfig.resizerStyle) {
    splitPaneConfig.resizerStyle = {
      ...splitPaneConfig.resizerStyle,
      cursor: 'default',
    };
  }

  return { splitPaneConfig, draggingPanelStyle };
};
