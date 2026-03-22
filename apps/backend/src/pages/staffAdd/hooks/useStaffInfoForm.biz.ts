import { Form, msgSuccess, type IOption } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  departmentBossUserAdd,
  departmentBossUserUpdate,
  type DepartmentStaffUserParams,
} from '@slt/services';
import { useInitFormValues } from './useInitFormValues';
import { closeAndRefreshPrevTab } from '@/store/effects';
import { default_password_str } from '../constants';
import { useTabSearchParams } from '@/store/system';

export type BasicInfoFormValues = {
  /** 选择的部门路径id数组 */
  departmentIds?: string[];
  userNo: string;
  showName: string;
  contactMobile: string;
  remark?: string;
} & (
  | { loginOpen: false }
  | {
      loginOpen: true;
      mobile: string;
      password: string;
      roleIdList: IOption[];
    }
);

export const useStaffInfoForm = () => {
  const [form] = Form.useForm<BasicInfoFormValues>();

  const searchParams = useTabSearchParams();
  const searchId = searchParams.get('id');
  const searchIType = searchParams.get('type');

  const { mutate: userAdd } = useMutation(departmentBossUserAdd);
  const { mutate: userUpdate } = useMutation(departmentBossUserUpdate);

  const handleSave = () => {
    form.validateFields().then(async (values) => {
      // 处理参数
      const { loginOpen, userNo, showName, contactMobile, remark } = values;
      const params: DepartmentStaffUserParams = {
        loginOpen,
        userNo,
        showName,
        contactMobile,
        remark,
      };

      if (values.departmentIds) {
        params.departmentId = [...values.departmentIds].reverse()[0];
      }

      if (loginOpen) {
        const { roleIdList = [], mobile, password } = values;
        params.mobile = mobile;
        params.password =
          password === default_password_str ? undefined : password;

        if (roleIdList.length > 0) {
          // 绑定角色
          params.roleIds = roleIdList.map((item) => item.key).join(',');
        }
      }

      // 有id 且不是复制，则为编辑
      if (searchId && searchIType !== 'copy') {
        // 编辑
        const res = await userUpdate({
          ...params,
          id: searchId,
        });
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
    });
  };

  return {
    form,
    handleSave,
  };
};
