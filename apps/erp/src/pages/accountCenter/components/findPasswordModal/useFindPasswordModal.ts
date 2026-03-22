import { Form, msgSuccess, type ModalRef } from '@slt/base-ui';
import type {
  RealNameVerifyFormValues,
  FindPasswordModalProps,
  SetPayPasswordFormValues,
} from './FindPasswordModal.types';
import { useCallback, useMemo, useRef, useState } from 'react';
import { desensitize, encryptPayPwd } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import {
  fundMemberFindPayPassword,
  fundMemberFindPayPasswordCheck,
} from '@slt/services';
import { isNil } from 'lodash-es';

export const useFindPasswordModal = (props: FindPasswordModalProps) => {
  const { mobile, onVerificationBeforeOperate, onSuccess } = props;

  /** 身份验证表单 */
  const [realNameVerifyForm] = Form.useForm<RealNameVerifyFormValues>();
  /** 设置支付密码表单 */
  const [setPayPasswordForm] = Form.useForm<SetPayPasswordFormValues>();
  /** 身份验证信息 */
  const [verifyInfo, setVerifyInfo] = useState<RealNameVerifyFormValues>();

  /** 身份验证-实名认证弹窗 */
  const realNameVerifyModalRef = useRef<ModalRef>(null);
  /** 设置新密码弹窗 */
  const setPasswordModalRef = useRef<ModalRef>(null);

  const { mutate: realNameVerifyAsync, isMutating: realNameVerifyLoading } =
    useMutation(fundMemberFindPayPasswordCheck);

  const { mutate: setPayPasswordAsync, isMutating: setPayPasswordLoading } =
    useMutation(fundMemberFindPayPassword);

  /** 手机号脱敏 */
  const mobileText = useMemo(() => desensitize(mobile, 3, 7), [mobile]);

  /** 展示身份验证弹窗 */
  const handleBeforeRealNameModalShow = useCallback(() => {
    if (onVerificationBeforeOperate?.()) {
      realNameVerifyForm.resetFields();
      setVerifyInfo(undefined);
      return true;
    }
    return false;
  }, [realNameVerifyForm, onVerificationBeforeOperate]);

  /** 确认提交身份验证 */
  const handleRealNameVerifyFormFinish = useCallback(
    async (values: RealNameVerifyFormValues) => {
      const res = await realNameVerifyAsync(values);
      if (res.success) {
        setVerifyInfo(values);
        realNameVerifyModalRef.current?.onClose();
        // 身份验证通过后，展示设置新支付密码弹窗
        setPasswordModalRef.current?.onOpen();
        setPayPasswordForm.resetFields();
      }
    },
    [realNameVerifyAsync, setPayPasswordForm],
  );

  /** 确认提交新密码 */
  const handleSetPasswordFormFinish = useCallback(
    async (values: SetPayPasswordFormValues) => {
      if (isNil(verifyInfo)) {
        return;
      }

      const { newPwd, checkPwd } = values;
      const params = {
        ...verifyInfo,
        newPayPassword: encryptPayPwd(newPwd),
        checkPassword: encryptPayPwd(checkPwd),
      };
      const res = await setPayPasswordAsync(params);
      if (res.success) {
        msgSuccess('找回支付密码成功，请保管好你的密码');
        onSuccess?.();
        setPasswordModalRef.current?.onClose();
      }
    },
    [verifyInfo, setPayPasswordAsync, onSuccess],
  );

  return {
    mobile,
    mobileText,
    realNameVerifyForm,
    setPayPasswordForm,
    realNameVerifyLoading,
    setPayPasswordLoading,
    realNameVerifyModalRef,
    setPasswordModalRef,
    handleBeforeRealNameModalShow,
    handleRealNameVerifyFormFinish,
    handleSetPasswordFormFinish,
  };
};
