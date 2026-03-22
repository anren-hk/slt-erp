import type { FormInstance, FormItemConfigDTO } from '@slt/base-ui';
import {
  ConfigForm,
  Form,
  Typography,
  Input,
  Partition,
  Flex,
  Button,
} from '@slt/base-ui';
import { useDepartments } from '@slt/biz-ui';
import { mobileRegexp } from '@slt/base-utils';
import { roleLikeNameNormal } from '@slt/services';
import { PasswordModal } from '@features/biz';
import { useCallback, useMemo } from 'react';
import { useInitFormValues } from '../hooks/useInitFormValues';
import { useTabSearchParams } from '@/store/system';
import type { BasicInfoFormValues } from '../hooks/useStaffInfoForm.biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type Props = {
  isDetailPage?: boolean;
  form: FormInstance<BasicInfoFormValues>;
};

const BaseInfoForm = (props: Props) => {
  const { form, isDetailPage } = props;
  const searchParams = useTabSearchParams();
  const isCopy = !!(searchParams.get('type') ?? '');

  const { staffDetail, initialValues } = useInitFormValues({
    form,
  });

  const { openTab } = useOpenTab();

  const isAdmin = staffDetail?.admin && !isCopy;
  const hasPassword = !!staffDetail?.loginOpen && !isCopy;

  const { departmentOptions } = useDepartments();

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
        type: 'input',
        formItemProps: {
          label: '职员编号',
          name: 'userNo',
          labelCol: { span: 5 },
          rules: [{ required: true }],
        },
        fieldProps: {
          disabled: isDetailPage || isAdmin,
        },
        colProps: {
          span: 6,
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
        colProps: {
          span: 6,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '手机号',
          name: 'contactMobile',
          labelCol: { span: 5 },
          rules: [
            { required: true },
            {
              pattern: mobileRegexp,
              message: '手机号格式不正确',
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
        colProps: {
          span: 6,
        },
      },
      {
        type: 'cascader',
        formItemProps: {
          label: '所属部门',
          name: 'departmentIds',
          labelCol: { span: 5 },
          rules: [
            {
              required: true,
              message: '请选择所属部门',
            },
          ],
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
          placeholder: '请选择所属部门',
        },
        colProps: {
          span: 6,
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
        colProps: {
          span: 6,
        },
      },
    ],
    [isDetailPage, isAdmin, departmentOptions, form],
  );

  const accountList: FormItemConfigDTO[] = useMemo(
    () => [
      {
        type: 'switch',
        formItemProps: {
          label: '是否允许登录',
          name: 'loginOpen',
        },
        fieldProps: {
          disabled: isDetailPage || isAdmin,
        },
        colProps: {
          span: 24,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '登录账号',
          name: 'mobile',
          rules: [{ required: true }],
        },
        fieldProps: {
          disabled: true,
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
        colProps: {
          span: 6,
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
        colProps: {
          span: 6,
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
      {
        type: 'apiSelect',
        formItemProps: {
          label: '角色',
          name: 'roleIdList',
          rules: [{ required: true }],
        },
        fieldProps: {
          authId: {
            authId: '234',
            tip: '无角色管理查看权限，请联系管理员开通',
          },
          disabled: isDetailPage || isAdmin,
          labelInValue: true,
          mode: 'multiple',
          placeholder: '请选择角色',
          request: roleLikeNameNormal,
          extraNode: (
            <Button
              authId="235"
              type="primary"
              size="small"
              onClick={() => openTab(routerMap.rolesManagement.route)}
            >
              新增
            </Button>
          ),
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
        colProps: {
          span: 6,
        },
      },
    ],
    [handlePasswordOk, hasPassword, isAdmin, isDetailPage, openTab],
  );

  const handleFieldsChange = useCallback(
    (changedFields: { name: string[] }[]) => {
      const { loginOpen, contactMobile } = form.getFieldsValue();
      if (['loginOpen', 'contactMobile'].includes(changedFields[0].name[0])) {
        if (loginOpen) {
          form.setFieldsValue({
            mobile: contactMobile,
          });
        }
      }
    },
    [form],
  );

  return (
    <Form
      id="staffAddBaseForm"
      enableUnsavedWarning={!isDetailPage}
      form={form}
      initialValues={{
        loginOpen: false,
        ...initialValues,
      }}
      disabled={isDetailPage}
      style={{ flex: 1 }}
      onFieldsChange={handleFieldsChange}
    >
      <Flex vertical className="h-full overflow-y-auto overflow-x-hidden">
        <Partition title="基本信息">
          <ConfigForm isShowAll list={basicList} />
        </Partition>
        <Partition title="账号信息" className="mt-xs flex-1">
          <ConfigForm isShowAll list={accountList} />
        </Partition>
      </Flex>
    </Form>
  );
};

export default BaseInfoForm;
