import { useMutation, useQuery } from '@slt/net-query';
import {
  roleListAll,
  roleAdd as serviceAdd,
  roleCopy as serviceCopy,
  roleDelete as serviceDelete,
  roleUpdate as serviceUpdate,
  roleSort as serviceSort,
  roleSaveResource as serviceSaveResource,
} from '@slt/services';
import { useMemo } from 'react';

export const useRolesAction = () => {
  const { data, isLoading, reload } = useQuery(roleListAll());

  const roles = useMemo(() => {
    return (data ?? []).map((role) => ({
      key: role.id,
      title: role.roleName,
      admin: role.admin,
      normalAdmin: role.normalAdmin,
      showDelete: !(role.admin || role.normalAdmin),
      showEdit: !(role.admin || role.normalAdmin),
    }));
  }, [data]);

  const { mutate: roleAdd } = useMutation(serviceAdd);
  const { mutate: roleCopy } = useMutation(serviceCopy);
  const { mutate: roleUpdate } = useMutation(serviceUpdate);
  const { mutate: roleDelete } = useMutation(serviceDelete);
  const { mutate: roleSort } = useMutation(serviceSort);
  const { mutate: roleAuthSave } = useMutation(serviceSaveResource);

  return {
    roles,
    isLoading,
    rolesReload: reload,
    roleAdd,
    roleCopy,
    roleUpdate,
    roleDelete,
    roleSort,
    roleAuthSave,
  };
};
