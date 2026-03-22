import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams, useUserInfo } from '@/store/system';
import { PasswordModal } from '@features/biz';
import type { FormInstance, FormItemConfigDTO } from '@slt/base-ui';
import {
  Alert,
  Button,
  Cascader,
  Condition,
  ConfigForm,
  Empty,
  Flex,
  Form,
  Input,
  Partition,
  PlusOutlined,
  RequiredLabel,
  Switch,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { useDepartments } from '@slt/biz-ui';
import clsx from 'clsx';
import { useCallback, useMemo } from 'react';
import { useHasBasicDataBindAuth } from '../hooks/useHasBasicDataBindAuth';
import { useGetStaffDetail } from '../hooks/useInitFormValues';
import { useRoles } from '../hooks/useRoles';
import type { BasicInfoFormValues } from '../hooks/useStaffInfoForm.biz';
import { GridCheckboxGroup } from './gridCheckboxGroup/GridCheckboxGroup';
import { authIdsMap } from '@/constants/authIds';

type Props = {
  form: FormInstance<BasicInfoFormValues>;
  pageType: 'add' | 'edit' | 'detail';
};

const BaseInfoForm = (props: Props) => {
  const { form, pageType } = props;
  const isAddPage = pageType === 'add';
  const isEditPage = pageType === 'edit';
  const isDetailPage = pageType === 'detail';
  const formItemLoginOpen = Form.useWatch('loginOpen', form);

  const userInfo = useUserInfo();

  const searchParams = useTabSearchParams();
  const isCopy = !!(searchParams.get('type') ?? '');

  const { staffDetail } = useGetStaffDetail();

  const isAdmin = staffDetail?.admin && !isCopy;
  const hasPassword = !!staffDetail?.loginOpen && !isCopy;

  const { departmentOptions } = useDepartments();

  const { openTab } = useOpenTab();

  const { authCheckMap } = useAuthCheckMap();

  const { hasBasicDataBindAuth } = useHasBasicDataBindAuth();

  const noSetLoginOpenAuthAndEditPage =
    !authCheckMap.staffInfo.setLoginOpen && isEditPage;

  const { roles, reloadRoles } = useRoles();

  const options = useMemo(() => {
    let rolesData = roles;

    // 如果是编辑超级管理员，展示所有角色
    // 否则过滤掉超级管理员
    if (!((isEditPage || isDetailPage) && staffDetail?.admin)) {
      rolesData = rolesData?.filter((role) => !role.admin);
    }

    const normalAdminRoleId = roles?.find(
      (role) => role.roleName === '管理员',
    )?.id;

    // 如果没有“绑定数据权限”权限
    // 新增不显示管理员
    // 编辑&&原数据不是管理员&&编辑人不是超级管理员，则不显示管理员
    if (
      !hasBasicDataBindAuth &&
      (isAddPage ||
        ((isEditPage || isDetailPage) &&
          !staffDetail?.roleList?.some(
            (role) => role.id === normalAdminRoleId,
          ) &&
          !userInfo?.admin))
    ) {
      rolesData = rolesData?.filter((role) => role.id !== normalAdminRoleId);
    }

    return rolesData?.map((role) => ({
      label: role.roleName,
      value: role.id,
    }));
  }, [
    roles,
    isEditPage,
    isDetailPage,
    staffDetail?.admin,
    staffDetail?.roleList,
    isAddPage,
    hasBasicDataBindAuth,
    userInfo?.admin,
  ]);

  const handlePasswordOk = useCallback(
    (password: string) => {
      form.setFieldsValue({
        password,
      });
    },
    [form],
  );

  const basicList: FormItemConfigDTO[] = useMemo(
    () => [
      {
        type: 'cascader',
        formItemProps: {
          label: '所属部门',
          name: 'departmentIds',
          labelCol: { span: 5 },
        },
        fieldProps: {
          // 去掉顶级部门和未分类(key为-2)
          options: departmentOptions,
          fieldNames: {
            label: 'title',
            value: 'key',
            children: 'children',
          },
          changeOnSelect: true,
          showCheckedStrategy: Cascader.SHOW_CHILD,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '职员编号',
          name: 'userNo',
          labelCol: { span: 5 },
          rules: [{ required: true }],
        },
        fieldProps: {
          maxLength: 20,
          disabled: isDetailPage || isAdmin,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '职员姓名',
          name: 'showName',
          labelCol: { span: 5 },
          rules: [{ required: true }],
        },
        fieldProps: {
          maxLength: 20,
          onBlur: () => {
            const values = form.getFieldsValue();
            if (values.loginOpen && !values?.loginName) {
              form.setFieldsValue({
                loginName: values.showName,
              });
            }
          },
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '手机号',
          name: 'contactMobile',
          labelCol: { span: 5 },
          rules: [
            {
              pattern: mobileRegexp,
              message: '请输入正确的手机号格式',
            },
          ],
        },
        fieldProps: {
          onBlur: () => {
            const values = form.getFieldsValue();
            const { loginOpen, contactMobile = '' } = values;
            const needSetMobile =
              loginOpen && !values?.mobile && mobileRegexp.test(contactMobile);
            if (needSetMobile) {
              form.setFieldsValue({ mobile: contactMobile });
            }
          },
        },
      },
      {
        type: 'textarea',
        formItemProps: {
          label: '备注',
          name: 'remark',
          labelCol: { span: 5 },
        },
        fieldProps: {
          showCount: true,
          maxLength: 200,
        },
      },
    ],
    [departmentOptions, form, isAdmin, isDetailPage],
  );

  const accountList: FormItemConfigDTO[] = useMemo(
    () => [
      {
        ...(authCheckMap.staffInfo.setLoginOpen
          ? { type: 'switch' }
          : {
              renderFormItem: () => {
                return (
                  <Tooltip title="无设置登录信息权限，请联系管理员">
                    <Switch disabled />
                  </Tooltip>
                );
              },
            }),
        formItemProps: {
          label: '是否允许登录',
          name: 'loginOpen',
        },
        fieldProps: {
          disabled: isDetailPage || isAdmin,
        },
        colProps: { span: 19 },
      },
      {
        type: 'input',
        formItemProps: {
          label: '登录账号名',
          name: 'loginName',
          rules: [
            {
              required: true,
            },
          ],
        },
        fieldProps: {
          maxLength: 20,
          placeholder: '默认等于员工姓名',
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'loginOpen',
          showCondition: [
            {
              fieldKey: 'loginOpen',
              fieldValue: [true],
            },
          ],
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '登录手机号',
          name: 'mobile',
          rules: [
            {
              pattern: mobileRegexp,
              message: '请输入正确的手机号格式',
            },
          ],
        },
        fieldProps: {
          disabled: isDetailPage || isAdmin,
          placeholder: '手机号作为登录账号',
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'loginOpen',
          showCondition: [
            {
              fieldKey: 'loginOpen',
              fieldValue: [true],
            },
          ],
        },
      },
      {
        formItemProps: {
          label: '登录密码',
          name: 'password',
          rules: [
            {
              required: true,
            },
          ],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'loginOpen',
          showCondition: [
            {
              fieldKey: 'loginOpen',
              fieldValue: [true],
            },
          ],
        },
        renderFormItem: () => (
          <Input.Password
            disabled
            addonAfter={
              isDetailPage || isAdmin ? (
                <Typography.Text disabled>
                  {hasPassword ? '重置密码' : '密码设置'}
                </Typography.Text>
              ) : (
                <PasswordModal
                  hasPassword={hasPassword}
                  onPasswordOk={handlePasswordOk}
                />
              )
            }
          />
        ),
      },
    ],
    [
      handlePasswordOk,
      hasPassword,
      isAdmin,
      isDetailPage,
      authCheckMap.staffInfo.setLoginOpen,
    ],
  );

  return (
    <Flex vertical className="h-full flex-1 overflow-y-auto overflow-x-hidden">
      <Partition
        title="基本信息"
        className={clsx({ 'flex-1': noSetLoginOpenAuthAndEditPage })}
      >
        <ConfigForm proportion={4} isShowAll list={basicList} />
      </Partition>
      <Condition visible={!noSetLoginOpenAuthAndEditPage}>
        <Partition
          title="账号信息"
          className={`mt-xs ${formItemLoginOpen ? '' : 'flex-1'}`}
        >
          <ConfigForm proportion={4} isShowAll list={accountList} />
        </Partition>
        <Condition visible={!!formItemLoginOpen}>
          <Partition
            title={
              <div className="flex flex-row items-center">
                <RequiredLabel>绑定角色</RequiredLabel>
                <Button
                  authId={authIdsMap.roleAndPermissionSetting.access}
                  type="link"
                  onClick={() => {
                    openTab(routerMap.rolesManagement.route);
                  }}
                  icon={<PlusOutlined />}
                  className="gap-xxs"
                >
                  新增角色
                </Button>
              </div>
            }
            className="mt-xs flex-1"
          >
            <Alert message="非超级管理员和管理员角色的员工，系统更新迭代新的功能时，默认是没有权限的，需要到【角色及权限管理】去手工设置" />
            {authCheckMap.roleAndPermissionSetting.access ? (
              <Form.Item name="roleIdArr" className="mb-0 mt-base">
                <GridCheckboxGroup
                  options={options}
                  disabled={isDetailPage || isAdmin}
                  onRefreshClick={reloadRoles}
                />
              </Form.Item>
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="无角色管理查看权限，请联系管理员开通"
              />
            )}
          </Partition>
        </Condition>
      </Condition>
    </Flex>
  );
};

export default BaseInfoForm;
