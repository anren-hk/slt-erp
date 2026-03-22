import { useCallback } from 'react';
import { type FormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { userQueryDepartmentByUser } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  form: FormInstance;
  /**业务员字段名 */
  salesmanField?: string;
  /**部门字段名 */
  departmentField?: string;
};

/**单据-业务员改变后查询对应部门信息 */
export const useQueryDepartmentBySalesManId = (props: Props) => {
  const {
    form,
    salesmanField = 'salesManId',
    departmentField = 'departmentId',
  } = props;

  const { mutate: queryDepartmentByUser } = useMutation(
    userQueryDepartmentByUser,
  );

  /**通过业务员查询所属部门信息 */
  const getDepartmentByUser = useCallback(
    async (id?: string) => {
      if (id) {
        const res = await queryDepartmentByUser({ id });
        if (res.success && res.data) {
          const departmentIds = res.data?.map((item) => item.departmentId);
          departmentIds?.shift();
          if (departmentIds?.length) {
            form.setFieldValue(departmentField, departmentIds);
          }
        }
      }
    },
    [departmentField, form, queryDepartmentByUser],
  );

  const onSalesManChange = useCallback(
    (values: CommonRecord) => {
      if (salesmanField in values) {
        void getDepartmentByUser(values[salesmanField]?.value);
      }
    },
    [getDepartmentByUser, salesmanField],
  );

  return {
    /**业务员改变查询所属部门信息 */
    onSalesManChange,
  };
};
