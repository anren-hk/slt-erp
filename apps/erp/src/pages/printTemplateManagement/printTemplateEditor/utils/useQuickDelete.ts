import { useCallback, useEffect } from 'react';

type Props = {
  currentId?: string;
  onDelete: (id: string) => void;
};

/**快速删除当前选中控件 */
export const useQuickDelete = (props: Props) => {
  const { currentId, onDelete } = props;

  const handleKeyDown = useCallback(
    (e: any) => {
      if (
        ['Backspace', 'Delete'].includes(e.code) &&
        !['INPUT', 'TEXTAREA'].includes(e.target.nodeName) &&
        currentId
      ) {
        onDelete(currentId);
      }
    },
    [currentId, onDelete],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};
