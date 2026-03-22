import { net } from '@slt/net';
import {
  roleListGlobalResource,
  roleListResource,
  roleListUser,
  type RoleListGlobalResourceDTO,
  type RoleListResourceDTO,
  type RoleListUserDTO,
} from '@slt/services';
import { useCallback, useEffect, useState } from 'react';

export type RoleAuthOriginData = {
  functionAuth: RoleListResourceDTO[];
  globalAuth: RoleListGlobalResourceDTO[];
  users: RoleListUserDTO[];
};

export const useFetchRoleAuth = (id?: string) => {
  const [roleAuthOriginData, setRoleAuthOriginData] = useState<
    RoleAuthOriginData | undefined
  >(undefined);

  const [loading, setLoading] = useState(false);

  const fetchRoleListResource = useCallback(async (id: string) => {
    return net.fetch(roleListResource({ id }));
  }, []);

  const fetchRoleListGlobalResource = useCallback(async (id: string) => {
    return net.fetch(roleListGlobalResource({ id }));
  }, []);

  const fetchRoleListUser = useCallback(async (id: string) => {
    return await net.fetch(roleListUser({ id }));
  }, []);

  const fetchData = useCallback(async () => {
    if (!id) {
      return;
    }

    setLoading(true);
    await Promise.all([
      fetchRoleListResource(id),
      fetchRoleListGlobalResource(id),
      fetchRoleListUser(id),
    ])
      .then((res) => {
        if (res.every((r) => r.success)) {
          setRoleAuthOriginData({
            functionAuth: res[0].data ?? [],
            globalAuth: res[1].data ?? [],
            users: res[2].data ?? [],
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [
    fetchRoleListGlobalResource,
    fetchRoleListResource,
    fetchRoleListUser,
    id,
  ]);

  useEffect(() => {
    if (!id) {
      return;
    }

    void fetchData();
  }, [fetchData, id]);

  return { roleAuthOriginData, reload: fetchData, loading };
};
