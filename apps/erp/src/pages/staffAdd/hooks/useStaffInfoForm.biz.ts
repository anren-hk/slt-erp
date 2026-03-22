import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  departmentErpUserAdd,
  departmentErpUserUpdate,
  type DepartmentStaffUserParams,
} from '@slt/services';
import { useGetStaffDetail, useInitFormValues } from './useInitFormValues';
import { closeAndRefreshPrevTab } from '@/store/effects';
import { default_password_str } from '../constants';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTabSearchParams } from '@/store/system';
import { useRoles } from './useRoles';
import { useGetUserBasicData } from './useGetUserBasicData';
import { useShowBasicDataBind } from './useShowBasicDataBind';

export type BasicInfoFormValues = {
  admin?: boolean;
  /** 选择的部门路径id数组 */
  departmentIds?: string[];
  /** 职员编号 */
  userNo: string;
  /** 职员姓名 */
  showName: string;
  /** 手机号 */
  contactMobile?: string;
  /** 备注 */
  remark?: string;
  /** 是否绑定全部客户 */
  wholeDistributor?: boolean;
  /** 是否绑定全部店铺 */
  wholeShop?: boolean;
  /** 是否绑定全部供应商 */
  wholeSupplier?: boolean;
  /** 是否绑定全部仓库 */
  wholeWarehouse?: boolean;
  /** 绑定客户id */
  distributorIds?: string[];
  /** 绑定店铺id */
  shopIds?: string[];
  /** 绑定供应商id */
  supplierIds?: string[];
  /** 绑定仓库id */
  warehouseIds?: string[];
} & (
  | { loginOpen: false }
  | {
      loginOpen: true;
      /** 登录账号名 */
      loginName: string;
      /** 登录手机号 */
      mobile?: string;
      /** 登录密码 */
      password: string;
      /** 确认登录密码 */
      confirmPassword: string;
      /** 绑定角色 */
      roleIdArr?: string[];
    }
);

export const useStaffInfoForm = (props: {
  pageType: 'add' | 'edit' | 'detail';
}) => {
  const { pageType } = props;
  const isDetailPage = pageType === 'detail';
  const isEditPage = pageType === 'edit';

  const [form] = Form.useForm<BasicInfoFormValues>();

  const searchParams = useTabSearchParams();
  const searchId = searchParams.get('id');
  const searchIType = searchParams.get('type');

  const { mutate: userAdd } = useMutation(departmentErpUserAdd);
  const { mutate: userUpdate } = useMutation(departmentErpUserUpdate);

  const { initialValues, initialLoading } = useInitFormValues({ form });

  const [selectedKey, setSelectedKey] = useState<string>('basicInfo');

  const { staffDetail } = useGetStaffDetail();

  const { showBasicDataBind } = useShowBasicDataBind({
    pageType,
    loginOpen: staffDetail?.loginOpen,
  });

  const { basicData, reloadBasicData } = useGetUserBasicData(showBasicDataBind);

  const { roles } = useRoles();

  const roleIdArr = Form.useWatch('roleIdArr', form);

  const hasNormalAdminRole = useMemo(() => {
    return (roleIdArr ?? []).includes(
      roles?.find((role) => role.roleName === '管理员')?.id,
    );
  }, [roleIdArr, roles]);

  useEffect(() => {
    // 当绑定角色选择了管理员时，基础数据绑定默认切换成全部
    if (hasNormalAdminRole) {
      form.setFieldsValue({
        wholeShop: true,
        shopIds: [],
        wholeWarehouse: true,
        warehouseIds: [],
        wholeDistributor: true,
        distributorIds: [],
        wholeSupplier: true,
        supplierIds: [],
      });
    }
  }, [form, hasNormalAdminRole]);

  // 数据权限控制disabled
  const basicDataDisabled = useMemo(() => {
    // 超级管理员编辑页面(因为复制页面角色选择是空的) || 角色包含管理员 || 详情页面
    return (
      (staffDetail?.admin && isEditPage) || hasNormalAdminRole || isDetailPage
    );
  }, [isEditPage, hasNormalAdminRole, staffDetail?.admin, isDetailPage]);

  const handleRefreshBasicData = useCallback(async () => {
    const res = await reloadBasicData();
    if (res.success) {
      msgSuccess('更新成功');
    }
  }, [reloadBasicData]);

  const handleFinishFailed = useCallback(() => {
    setSelectedKey('basicInfo');
  }, []);

  const handleFinish = useCallback(
    async (values: BasicInfoFormValues) => {
      const { loginOpen, userNo, showName, contactMobile, remark } = values;

      let params: DepartmentStaffUserParams = {
        loginOpen,
        userNo,
        showName,
        contactMobile,
        remark,
      };

      if (values.departmentIds) {
        // 所属部门
        params.departmentId = [...values.departmentIds].reverse()[0];
      }

      if (loginOpen) {
        // 账号允许登录
        const { roleIdArr = [], loginName, mobile, password } = values;
        if (roleIdArr.length === 0) {
          // 允许登录的职员需要绑定角色
          msgWarn('请绑定角色');
          return;
        }

        params.mobile = mobile;
        params.loginName = loginName;
        params.password =
          password === default_password_str ? undefined : password;

        if (roleIdArr.length > 0) {
          // 绑定角色
          params.roleIds = roleIdArr.join(',');
        }
      }

      params = {
        ...params,
        wholeDistributor: values.wholeDistributor,
        distributorIds: values.distributorIds?.join(),
        wholeShop: values.wholeShop,
        shopIds: values.shopIds?.join(),
        wholeSupplier: values.wholeSupplier,
        supplierIds: values.supplierIds?.join(),
        wholeWarehouse: values.wholeWarehouse,
        warehouseIds: values.warehouseIds?.join(),
      };

      // 有id 且不是复制，则为编辑
      if (searchId && searchIType !== 'copy') {
        // 编辑
        const res = await userUpdate({ ...params, id: searchId });
        if (res.success) {
          msgSuccess('职员编辑成功');
          closeAndRefreshPrevTab();
        }
      } else {
        // 调用接口保存
        const res = await userAdd(params);
        if (res.success) {
          msgSuccess('职员创建成功');
          closeAndRefreshPrevTab();
        }
      }
    },
    [searchIType, searchId, userAdd, userUpdate],
  );

  const handleMenuSelect = useCallback(
    (key: { key: string }) => {
      const loginOpen = form.getFieldValue('loginOpen');
      if (loginOpen) {
        setSelectedKey(key.key);
      } else {
        if (key.key !== 'basicInfo') {
          msgWarn('当前职员未允许登陆，请先允许登陆后再绑定数据');
        }

        setSelectedKey('basicInfo');
      }
    },
    [form],
  );

  return {
    basicData,
    basicDataDisabled,
    handleRefreshBasicData,
    form,
    initialValues,
    initialLoading,
    selectedKey,
    showBasicDataBind,
    handleMenuSelect,
    handleFinish,
    handleFinishFailed,
  };
};
