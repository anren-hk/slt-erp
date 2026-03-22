import { useDepartments } from '../useDepartments';
import { type TreeProps } from '@slt/base-ui';
import { useEffect, useMemo, useRef, useState } from 'react';

export const useAddStaffModal = (props: any) => {
  const { extraQuery: extraQueryFromProps } = props;

  const { departments, isLoading } = useDepartments();

  const [selectedDepartment, setSelectedDepartment] = useState(undefined);

  const treeRef = useRef<any>(null);

  useEffect(() => {
    if (departments.length > 0) {
      treeRef.current?.setCurrentSelectNodes([departments[0]]);
      setSelectedDepartment(departments[0]);
    }
  }, [departments]);

  const handleTreeNodeSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    setSelectedDepartment(info.node);
  };

  const extraQuery = useMemo(
    () => ({
      departmentId: selectedDepartment?.key,
      ...extraQueryFromProps,
    }),
    [selectedDepartment?.key, extraQueryFromProps],
  );

  return {
    treeRef,
    extraQuery,
    departments,
    departmentsFetching: isLoading,
    selectedDepartment,
    handleTreeNodeSelect,
  };
};
