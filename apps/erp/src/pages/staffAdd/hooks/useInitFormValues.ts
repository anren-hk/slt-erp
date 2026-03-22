import { useTabSearchParams } from '@/store/system';
import { findTreePathByValue } from '@slt/base-ui';
import { useDepartments } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import { departmentBossUserDetail } from '@slt/services';
import { useDeepCompareEffect } from 'ahooks';
import { cloneDeep } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { default_password_str } from '../constants';
import { useHasBasicDataBindAuth } from './useHasBasicDataBindAuth';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';

export const useGetStaffDetail = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';
  const { data, isLoading } = useQuery(departmentBossUserDetail({ id }), {
    queryOptions: {
      enabled: !!id,
    },
  });

  const staffDetail = useMemo(() => {
    if (data) {
      let { dataPermissionBasicVO, ...detail } = cloneDeep(data);
      let basicDataPermission = {};
      if (dataPermissionBasicVO) {
        basicDataPermission = {
          wholeShop: dataPermissionBasicVO.wholeShop,
          shopIds: dataPermissionBasicVO.shopList
            ?.filter((item) => item.hasPermission)
            ?.map((shop) => shop.dataId),
          wholeDistributor: dataPermissionBasicVO.wholeDistributor,
          distributorIds: dataPermissionBasicVO.distributorList
            ?.filter((item) => item.hasPermission)
            ?.map((distributor) => distributor.dataId),
          wholeSupplier: dataPermissionBasicVO.wholeSupplier,
          supplierIds: dataPermissionBasicVO.supplierList
            ?.filter((item) => item.hasPermission)
            ?.map((supplier) => supplier.dataId),
          wholeWarehouse: dataPermissionBasicVO.wholeWarehouse,
          warehouseIds: dataPermissionBasicVO.warehouseList
            ?.filter((item) => item.hasPermission)
            ?.map((warehouse) => warehouse.dataId),
        };

        detail = {
          ...detail,
          ...basicDataPermission,
        };
      }

      return detail;
    }
    return data;
  }, [data]);

  return { staffDetail, staffDetailFetching: isLoading };
};

export const useInitFormValues = (props: any) => {
  const { form } = props;
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';
  const isCopy = searchParams.get('type') === 'copy';

  const { departments, departmentOptions } = useDepartments();

  const { staffDetail } = useGetStaffDetail();

  const { hasBasicDataBindAuth } = useHasBasicDataBindAuth();

  const [initialValues, setInitialValues] = useState<
    Record<string, any> | undefined
  >(undefined);

  const [initialLoading, setInitialLoading] = useState(true);

  const { authCheckMap } = useAuthCheckMap();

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

    // 通过id查数据
    const departmentId = staffDetail.departmentId;
    const departmentArr = findTreePathByValue({
      targetValue: `${departmentId}`,
      options: departmentOptions,
      fieldNames: {
        value: 'key',
      },
    });

    if (isCopy) {
      // 复制的时候，如果复制的管理员，没有绑定数据权限，则要把管理员角色过滤掉
      const values = {
        departmentIds: departmentArr?.map((dep) => dep.key),
        roleIdArr: staffDetail.roleList
          ?.filter((role) => hasBasicDataBindAuth || role.roleName !== '管理员')
          ?.map((role) => role.id),
        remark: staffDetail.remark,
        // 有设置登录权限才回显登录信息
        loginOpen: authCheckMap.staffInfo.setLoginOpen
          ? staffDetail.loginOpen
          : false,
      };
      if (staffDetail.admin) {
        delete values.roleIdArr;
      }

      setInitialValues(values);
    } else {
      setInitialValues({
        ...staffDetail,
        departmentIds: departmentArr?.map((dep) => dep.key),
        roleIdArr: staffDetail.roleList?.map((role) => role.id),
        password:
          isCopy || !staffDetail.loginOpen ? undefined : default_password_str, // 编辑的时候固定回显8个*
      });
    }

    setInitialLoading(false);
  }, [
    form,
    departments,
    departmentOptions,
    searchParams,
    staffDetail,
    hasBasicDataBindAuth,
  ]);

  useEffect(() => {
    initialValues && form.resetFields();
  }, [form, initialValues]);

  return { initialValues, initialLoading };
};
