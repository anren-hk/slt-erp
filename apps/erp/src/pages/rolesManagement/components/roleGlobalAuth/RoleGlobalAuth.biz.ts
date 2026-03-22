import type { AuthId } from '@slt/base-ui';
import { useEffect } from 'react';
import type { RoleListGlobalResourceDTO } from '@slt/services';

export type Props = {
  authId?: AuthId;
  disabled?: boolean;
  globalAuth?: RoleListGlobalResourceDTO[];
  checkedList?: string[];
  setCheckedList: (checkedList: string[]) => void;
  onChange?: (checkedValue: string[]) => void;
  setDataChange: (dataChange: boolean) => void;
};

export const useRoleGlobalAuth = (props: Props) => {
  const { globalAuth, checkedList, setCheckedList, onChange, setDataChange } =
    props;

  useEffect(() => {
    if (globalAuth && globalAuth.length > 0) {
      setCheckedList(
        globalAuth?.filter((item) => item.permission).map((item) => item.id) ??
          [],
      );
    }
  }, [globalAuth, setCheckedList]);

  const handleCheckboxChange = (checkedValue: string[]) => {
    setDataChange(true);
    onChange?.(checkedValue);
    setCheckedList(checkedValue);
  };

  return {
    checkedList,
    handleCheckboxChange,
  };
};
