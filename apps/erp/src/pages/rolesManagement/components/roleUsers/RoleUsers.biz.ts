import { msgWarn, type AuthId } from '@slt/base-ui';
import { useCallback, useMemo, useState } from 'react';
import { uniqBy } from 'lodash-es';
import type { RoleItem } from '../../RolesManagement.biz';
import type { RoleListUserDTO } from '@slt/services';

export type Props = {
  authId?: AuthId;
  disabled?: boolean;
  selectedRole: RoleItem | undefined;
  users?: RoleListUserDTO[];
  setUsers: (users: RoleListUserDTO[]) => void;
  setDataChange: (change: boolean) => void;
};

export const useRoleUsers = (props: Props) => {
  const { selectedRole, users, setUsers, setDataChange } = props;

  const [selectedRows, setSelectedRows] = useState<RoleListUserDTO[]>([]);

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row.id) ?? [];
  }, [selectedRows]);

  const handleSelectedChange = (rows: RoleListUserDTO[]) => {
    setSelectedRows(rows);
  };

  const handleDeleteUsers = useCallback(() => {
    if (selectedRows && selectedRows.length < 1) {
      msgWarn('请请先勾选数据');
      return;
    }

    setDataChange(true);

    setUsers(
      users?.filter(
        (user) => !selectedRows.find((row) => row.id === user.id),
      ) ?? [],
    );
    setSelectedRows([]);
  }, [selectedRows, setDataChange, setUsers, users]);

  const addStaffModalExtraQuery = useMemo(() => {
    if (selectedRole?.key) {
      return {
        enable: true,
        roleId: selectedRole.key,
      };
    }
    return {
      enable: true,
    };
  }, [selectedRole?.key]);

  const handleAddStaffOk = useCallback(
    (staffData: RoleListUserDTO[]) => {
      setDataChange(true);
      setSelectedRows([]);
      setUsers(uniqBy(users?.concat(staffData) ?? [], 'id'));
    },
    [setDataChange, setUsers, users],
  );

  return {
    selectedRows,
    selectedRowKeys,
    addStaffModalExtraQuery,
    handleAddStaffOk,
    handleSelectedChange,
    handleDeleteUsers,
  };
};
