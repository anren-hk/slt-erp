import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  IdentityVerifyFormValues,
  ModifyPasswordFormValues,
  ModifyPayPasswordModalProps,
} from './ModifyPayPasswordModal.types';
import { desensitize, encryptPayPwd } from '@slt/utils';
import { Form, msgSuccess, type ModalRef } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  fundMemberEditPayPassword,
  fundMemberEditPayPasswordCheck,
} from '@slt/services';
import { isNil } from 'lodash-es';

export const useModifyPayPasswordModal = (
  props: ModifyPayPasswordModalProps,
) => {
  const { mobile, onVerificationBeforeOperate } = props;

  /** 身份验证信息 */
  const [verifyInfo, setVerifyInfo] = useState<IdentityVerifyFormValues>();

  /** 身份验证弹窗 */
  const identityVerifyModalRef = useRef<ModalRef>(null);
  /** 修改密码弹窗 */
  const modifyPasswordModalRef = useRef<ModalRef>(null);
  /** 身份验证表单 */
  const [identityVerifyForm] = Form.useForm<IdentityVerifyFormValues>();
  /** 修改密码表单 */
  const [modifyPasswordForm] = Form.useForm<ModifyPasswordFormValues>();

  const { mutate: identityVerifyAsync, isMutating: identityVerifyLoading } =
    useMutation(fundMemberEditPayPasswordCheck);
  const { mutate: modifyPasswordAsync, isMutating: modifyPasswordLoading } =
    useMutation(fundMemberEditPayPassword);

  const mobileText = useMemo(() => desensitize(mobile, 3, 7), [mobile]);

  /** 展示身份验证弹窗 */
  const handleShowIdentityVerifyModal = useCallback(() => {
    if (onVerificationBeforeOperate?.()) {
      identityVerifyForm.resetFields();
      setVerifyInfo(undefined);
      return true;
    }

    return false;
  }, [identityVerifyForm, onVerificationBeforeOperate]);

  /** 确认提交身份验证 */
  const handleIdentityVerifyFormFinish = useCallback(
    async (values: IdentityVerifyFormValues) => {
      const { oldPwd, validCode } = values;
      const params = {
        validCode,
        oldPassword: encryptPayPwd(oldPwd),
      };
      const res = await identityVerifyAsync(params);
      if (res.success) {
        setVerifyInfo(values);
        identityVerifyModalRef.current?.onClose();
        // 身份验证通过后展示修改密码弹窗
        modifyPasswordModalRef.current?.onOpen();
        modifyPasswordForm.resetFields();
      }
    },
    [identityVerifyAsync, modifyPasswordForm],
  );

  /** 修改支付密码 */
  const handleModifyPasswordFormFinish = useCallback(
    async (values: ModifyPasswordFormValues) => {
      if (isNil(verifyInfo)) {
        return;
      }

      const { newPwd, checkPwd } = values;
      const params = {
        validCode: verifyInfo.validCode,
        oldPayPassword: encryptPayPwd(verifyInfo.oldPwd),
        newPayPassword: encryptPayPwd(newPwd),
        checkPassword: encryptPayPwd(checkPwd),
      };
      const res = await modifyPasswordAsync(params);
      if (res.success) {
        msgSuccess('修改支付密码成功，请保管好你的密码');
        modifyPasswordModalRef.current?.onClose();
      }
    },
    [modifyPasswordAsync, verifyInfo],
  );

  return {
    mobile,
    mobileText,
    identityVerifyForm,
    modifyPasswordForm,
    identityVerifyLoading,
    modifyPasswordLoading,
    identityVerifyModalRef,
    modifyPasswordModalRef,
    handleShowIdentityVerifyModal,
    handleIdentityVerifyFormFinish,
    handleModifyPasswordFormFinish,
  };
};
