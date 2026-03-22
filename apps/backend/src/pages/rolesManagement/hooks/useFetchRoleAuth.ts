import { net } from '@slt/net';
import { roleListResource, roleListUser } from '@slt/services';
import { useCallback, useEffect, useState } from 'react';

export const useFetchRoleAuth = (id?: string) => {
  const [roleAuthOriginData, setRoleAuthOriginData] = useState<any>(undefined);

  const [loading, setLoading] = useState(false);

  const fetchRoleListResource = useCallback(async (id: string) => {
    return net.fetch(roleListResource({ id }));
  }, []);

  const fetchRoleListUser = useCallback(async (id: string) => {
    return await net.fetch(roleListUser({ id }));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchRoleListResource(id), fetchRoleListUser(id)])
      .then((res) => {
        if (res.every((r) => r.success)) {
          setRoleAuthOriginData({
            functionAuth: res[0].data,
            users: res[1].data,
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [fetchRoleListResource, fetchRoleListUser, id]);

  useEffect(() => {
    if (!id) {
      return;
    }

    fetchData();
  }, [fetchData, id]);

  return { roleAuthOriginData, reload: fetchData, loading };
};
