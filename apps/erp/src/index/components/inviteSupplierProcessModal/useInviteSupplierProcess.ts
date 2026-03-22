import { Form, Modal, msgSuccess } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import type { DistributorMerchantToCooperationParams } from '@slt/services';
import {
  distributorMerchantCheckToCooperation,
  distributorMerchantToCooperation,
} from '@slt/services';
import { AESDecrypt } from '@slt/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  EchoFormValues,
  InviteSupplierProcessModalFormValues,
} from './types';
import { parseJSON } from '@slt/base-utils';
import { useTabSearchParams } from '@/store/system';
import { useModalOpenPriority } from '@/hooks/useModalOpenPriority';
import { ModalOpenPriorityEnum } from '@/constants/common';

export default function useInviteSupplierProcess() {
  const [form] = Form.useForm<InviteSupplierProcessModalFormValues>();
  const [formInvite] = Form.useForm<any>();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const { mutate: checkIsCooperation } = useMutation(
    distributorMerchantCheckToCooperation,
  );

  const searchParams = useTabSearchParams();
  const code = searchParams.get('inviteCode') ?? '';

  const decryptCode = (code: string) => {
    const suffix = 'QWERTYUIOPQPALZM';
    const decryptCode = AESDecrypt(code, suffix);
    return parseJSON<EchoFormValues>(decryptCode, 'object');
  };

  const echoFormValues = useMemo(() => {
    const decodeURLCode = decodeURIComponent(code);
    const { saleId, saleName, distributorTenantName, ...rest } =
      decryptCode(decodeURLCode);
    return {
      merchantCustomName: distributorTenantName,
      ...rest,
    };
  }, [code]);

  useEffect(() => {
    if (step === 1) {
      form.setFieldsValue(echoFormValues);
    }
  }, [echoFormValues, form, step]);

  const onCancel = () => {
    setOpen(false);
  };

  const handleCheckIsCooperation = async () => {
    if (code) {
      // 解码
      const res = await checkIsCooperation(decodeURIComponent(code));
      if (res.success && res.data) {
        setOpen(true);
      }
      return !!res.data;
    }
  };

  const { onCloseModal } = useModalOpenPriority({
    priority: ModalOpenPriorityEnum.InviteSupplierProcessModal,
    showModal: handleCheckIsCooperation,
    onCancel,
  });

  // 客户为未合作/待审核/待授权时
  const { mutate: toCooperation, isMutating } = useMutation(
    distributorMerchantToCooperation,
  );

  const onSubmit = async () => {
    form.validateFields().then(async (values) => {
      const { sales, tagList, ...rest } = values || {};
      const params: DistributorMerchantToCooperationParams = {
        ...rest,
        inviteCode: decodeURIComponent(code),
        saleName: sales?.label || '',
        saleId: sales?.value || '',
        tagIdList: tagList?.map((item) => item.value),
      };
      const res = await toCooperation(params);
      if (res.success) {
        msgSuccess('操作成功');
        onCloseModal();
      }
    });
  };

  return {
    form,
    open,
    step,
    echoFormValues,
    isMutating,
    code,
    formInvite,
    setStep,
    onSubmit,
    onCancel: onCloseModal,
  };
}
