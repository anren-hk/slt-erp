import { useMutation } from '@slt/net-query';
import {
  departmentBossUserDelete,
  departmentBossUserEnable,
  departmentBossUserStop,
} from '@slt/services';

export const useStaffBatchRequest = () => {
  const { mutate: userEnable } = useMutation(departmentBossUserEnable);
  const { mutate: userStop } = useMutation(departmentBossUserStop);
  const { mutate: userDelete } = useMutation(departmentBossUserDelete);

  return {
    userEnable,
    userStop,
    userDelete,
  };
};
