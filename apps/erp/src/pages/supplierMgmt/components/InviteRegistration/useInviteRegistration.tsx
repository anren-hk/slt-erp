import { Form, msgSuccess, type RadioChangeEvent } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicSupplierMerchantInviteRegisterPrintingHouse,
  type BasicSupplierMerchantInviteRegisterPrinting,
  type BasicSupplierMerchantInviteRegisterPrintingHouse,
} from '@slt/services';
import { useCallback, useState } from 'react';
import { InviteModeType } from './type';

type UseInviteRegistration = {
  id: string;
  reloadTable: () => void;
};

export const useInviteRegistration = (props: UseInviteRegistration) => {
  const { id, reloadTable } = props;
  /**邀请合作modal状态 */
  const [isModalOpen, setIsModalOpen] = useState(false);
  // 控制当前选中的手机号类型
  const [phoneNumberType, setPhoneNumberType] = useState<number>(
    InviteModeType['为印刷厂注册书链通账号'],
  );
  const [formRgister] =
    Form.useForm<BasicSupplierMerchantInviteRegisterPrintingHouse>();

  const { mutate: inviteRegisterPrintingHouse, isMutating: isLoading } =
    useMutation(basicSupplierMerchantInviteRegisterPrintingHouse);

  const showModal = useCallback(() => {
    setIsModalOpen(true);
    setPhoneNumberType(InviteModeType['为印刷厂注册书链通账号']);
  }, [setIsModalOpen]);

  const handleOk = useCallback(async () => {
    const form = formRgister;
    // 1. 表单验证
    await form.validateFields();
    const formData = form.getFieldsValue();
    const res = await inviteRegisterPrintingHouse({ ...formData, id });
    if (res.success) {
      msgSuccess('操作成功');
      setIsModalOpen(false);
      reloadTable();
    }
  }, [formRgister, inviteRegisterPrintingHouse, id, reloadTable]);

  // 当 Radio 变化时更新 phoneNumberType 状态
  const handleRadioChange = (e: RadioChangeEvent) => {
    setPhoneNumberType(e.target.value);
  };

  const handleCancel = useCallback(() => {
    setIsModalOpen(false);
  }, [setIsModalOpen]);

  return {
    formRgister,
    isModalOpen,
    phoneNumberType,
    setIsModalOpen,
    showModal,
    handleOk,
    handleCancel,
    handleRadioChange,
  };
};
