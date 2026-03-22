import { useQuery, type UseQueryOptions } from '@slt/net-query';
import { departmentListAll, type DepartmentListAllDTO } from '@slt/services';
import { useMemo } from 'react';

type UserDepartmentsProps = {
  fetchOptions?: UseQueryOptions<DepartmentListAllDTO>;
};

export const useDepartments = (props?: UserDepartmentsProps) => {
  const { fetchOptions } = props ?? {};
  const { data, isLoading, reload } = useQuery(
    departmentListAll(),
    fetchOptions,
  );

  const departments = useMemo(() => {
    if (data) {
      data.showEdit = false;
      data.showDelete = false;
      return [data];
    }

    return [];
  }, [data]);

  const departmentOptions = useMemo(() => {
    if (data) {
      return (data?.children ?? []).filter((d) => d.key !== '-2');
    }

    return [];
  }, [data]);

  return {
    departments,
    departmentOptions,
    isLoading,
    reload,
  };
};
