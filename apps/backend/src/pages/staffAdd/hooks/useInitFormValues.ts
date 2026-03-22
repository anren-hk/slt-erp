import { useQuery } from '@slt/net-query';
import { departmentBossUserDetail } from '@slt/services';
import { useDepartments } from '@slt/biz-ui';
import { findTreePathByValue } from '@slt/base-ui';
import { default_password_str } from '../constants';
import { useTabSearchParams } from '@/store/system';
import { useDeepCompareEffect } from 'ahooks';
import { useEffect, useState } from 'react';

export const useGetStaffDetail = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';
  const { data, isLoading } = useQuery(departmentBossUserDetail({ id }), {
    queryOptions: {
      enabled: !!id,
    },
  });

  return { staffDetail: data, staffDetailFetching: isLoading };
};

export const useInitFormValues = (props: any) => {
  const { form } = props;
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';
  const isCopy = searchParams.get('type') === 'copy';

  const { departments, departmentOptions } = useDepartments();

  const { staffDetail } = useGetStaffDetail();

  const [initialValues, setInitialValues] = useState<
    Record<string, any> | undefined
  >(undefined);

  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setInitialLoading(false);
    }
  }, [id]);

  useDeepCompareEffect(() => {
    if (departments.length === 0) {
      return;
    }

    if (!staffDetail) {
      // 新增，根据地址栏departmentIds回显
      const departmentArr = findTreePathByValue({
        targetValue: searchParams.get('departmentIds') ?? '',
        options: departmentOptions,
        fieldNames: {
          value: 'key',
        },
      });
      setInitialValues({
        departmentIds: departmentArr?.map((dep) => dep.key),
      });

      return;
    }

    const departmentId = staffDetail.departmentId;
    const departmentArr = findTreePathByValue({
      targetValue: `${departmentId}`,
      options: departmentOptions,
      fieldNames: {
        value: 'key',
      },
    });

    if (isCopy) {
      setInitialValues({
        departmentIds: departmentArr?.map((dep) => dep.key),
        roleIdList: staffDetail.roleList?.map((role) => ({
          key: role.id,
          label: role.roleName,
        })),
        remark: staffDetail.remark,
      });
    } else {
      setInitialValues({
        ...staffDetail,
        departmentIds: departmentArr?.map((dep) => dep.key),
        roleIdList: staffDetail.roleList?.map((role) => ({
          key: role.id,
          label: role.roleName,
        })),
        password:
          isCopy || !staffDetail.loginOpen ? undefined : default_password_str, // 编辑的时候固定回显8个*
      });
    }

    setInitialLoading(false);
  }, [form, departmentOptions, searchParams, staffDetail]);

  useEffect(() => {
    initialValues && form.resetFields();
  }, [form, initialValues]);

  return { staffDetail, initialValues, initialLoading };
};
