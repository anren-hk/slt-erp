import { useMutation } from '@slt/net-query';
import {
  departmentAdd as serviceAdd,
  departmentRename as serviceRename,
  departmentDelete as serviceDelete,
  departmentSort as serviceSort,
} from '@slt/services';

export const useDepartmentRequest = () => {
  const { mutate: departmentAdd } = useMutation(serviceAdd);
  const { mutate: departmentRename } = useMutation(serviceRename);
  const { mutate: departmentDelete } = useMutation(serviceDelete);
  const { mutate: departmentSort } = useMutation(serviceSort);

  return {
    departmentAdd,
    departmentRename,
    departmentDelete,
    departmentSort,
  };
};
