import { useMemo, useState } from 'react';
import { msgWarn } from '@slt/base-ui';
import type { SubMenuItemProps, SubMenuItemUIProps } from './SubMenuItem.types';

export const useSubMenuItem = (props: SubMenuItemProps): SubMenuItemUIProps => {
  const { menu, activePagePath, onMenuNameChange } = props;

  const [showInput, setShowInput] = useState(false);
  const [inputVal, setInputVal] = useState('');

  const handleShowInput = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    setInputVal(menu?.menuName);
    setShowInput(true);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value?.trim());
  };

  const onSave = () => {
    if (inputVal) {
      onMenuNameChange?.(menu.menuCode, inputVal);
    } else {
      msgWarn('菜单名称不能为空');
    }

    onCancel();
  };

  const onCancel = () => {
    setInputVal('');
    setShowInput(false);
  };

  const isActive = useMemo(() => {
    return !!activePagePath && menu.pagePath === activePagePath;
  }, [activePagePath, menu.pagePath]);

  return {
    ...props,
    isActive,
    showInput,
    inputVal,
    handleShowInput,
    onInputChange,
    onSave,
  };
};
