import { msgWarn, type AuthId } from '@slt/base-ui';
import { useCallback, useMemo, useState } from 'react';
import { uniqBy } from 'lodash-es';
import type { RoleItem } from '../../RolesManagement.biz';

export type Props = {
  authId?: AuthId;
  disabled?: boolean;
  selectedRole: RoleItem | undefined;
  users: any[];
  setUsers: (users: any[]) => void;
  setDataChange: (change: boolean) => void;
};

export const useRoleUsers = (props: Props) => {
  const { selectedRole, users, setUsers, setDataChange } = props;

  const [selectedRows, setSelectedRows] = useState([]);

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row.id);
  }, [selectedRows]);

  const handleSelectedChange = (rows) => {
    setSelectedRows(rows);
  };

  const handleDeleteUsers = useCallback(() => {
    if (selectedRows.length < 1) {
      msgWarn('请至少选择一条数据');
      return;
    }

    setDataChange(true);

    setUsers(
      users.filter((user) => !selectedRows.find((row) => row.id === user.id)),
    );
    setSelectedRows([]);
  }, [selectedRows, setDataChange, setUsers, users]);

  const addStaffModalExtraQuery = useMemo(() => {
    if (selectedRole?.key) {
      return {
        roleId: selectedRole.key,
      };
    }
    return {};
  }, [selectedRole?.key]);

  const handleAddStaffOk = useCallback(
    async (staffData: any[]) => {
      setDataChange(true);
      setSelectedRows([]);
      setUsers(uniqBy(users.concat(staffData), 'id'));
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
