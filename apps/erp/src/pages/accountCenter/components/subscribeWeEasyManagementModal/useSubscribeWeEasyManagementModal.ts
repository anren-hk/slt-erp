import { useCallback, useRef, useState } from 'react';
import {
  securityPolicyUrl,
  type SubscribeWeEasyManagementModalProps,
} from './SubscribeWeEasyManagementModal.types';
import { VerificationStatus } from '../../data';
import { useActions } from '@/store/system';
import {
  fundAnonVerificationQuery,
  fundPayMemberCenterVerificationQuery,
  type PayMemberCenterVerificationDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { ModalRef } from '@slt/base-ui';

export const useSubscribeWeEasyManagementModal = (
  props: SubscribeWeEasyManagementModalProps,
) => {
  const { userId, memberVerificationId, onFinish, onClose, ...rest } = props;

  const { closeActiveTab } = useActions();

  const [loading, setLoading] = useState<boolean>(false);
  const [submitResult, setSubmitResult] =
    useState<PayMemberCenterVerificationDTO>();

  const modalRef = useRef<ModalRef>(null);

  const { mutate: getSubmitResult } = useMutation(
    fundPayMemberCenterVerificationQuery,
    {
      mutationOptions: {
        onSuccess: (res) => {
          const { data } = res;
          setSubmitResult(data);
          switch (data?.status) {
            case VerificationStatus.认证通过:
            case VerificationStatus.预校验成功: {
              setLoading(false);
              break;
            }
            case VerificationStatus.预校验失败: {
              setLoading(false);
              break;
            }
            case VerificationStatus.待预校验完成: {
              setTimeout(() => {
                if (loading) {
                  void getSubmitResult();
                }
              }, 2000);
              break;
            }
            case VerificationStatus.待确认授权支付协议: {
              setLoading(false);
              break;
            }
          }
        },
      },
    },
  );

  const { mutate: getSubmitResultWithoutLogin } = useMutation(
    fundAnonVerificationQuery,
    {
      mutationOptions: {
        onSuccess: (res) => {
          const { data } = res;
          setSubmitResult(data);
          switch (data?.status) {
            case VerificationStatus.认证通过:
            case VerificationStatus.预校验成功: {
              setLoading(false);
              break;
            }
            case VerificationStatus.预校验失败: {
              setLoading(false);
              break;
            }
            case VerificationStatus.待预校验完成: {
              setTimeout(() => {
                if (loading && userId && memberVerificationId) {
                  const params = { userId, memberVerificationId };
                  void getSubmitResultWithoutLogin(params);
                }
              }, 2000);
              break;
            }
            case VerificationStatus.待确认授权支付协议: {
              setLoading(false);
              break;
            }
          }
        },
      },
    },
  );

  const handleFinish = useCallback(() => {
    if (onFinish) {
      onFinish();
    } else if (userId && memberVerificationId) {
      window.opener = null;
      window.open('', '_self', '');
      window.close();
    } else {
      closeActiveTab();
    }
  }, [closeActiveTab, onFinish, memberVerificationId, userId]);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
    if (loading) {
      setLoading(false);
      setSubmitResult(undefined);
    } else {
      setLoading(true);
      if (userId && memberVerificationId) {
        // iwatch2跳转实名认证(无需登录)
        const params = { userId, memberVerificationId };
        void getSubmitResultWithoutLogin(params);
      } else {
        void getSubmitResult();
      }
    }
  }, [
    getSubmitResult,
    getSubmitResultWithoutLogin,
    loading,
    memberVerificationId,
    userId,
  ]);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
    onClose?.(!!submitResult?.failReason);
  }, [onClose, submitResult?.failReason]);

  const onClickSecurityPolicy = useCallback(() => {
    window.open(securityPolicyUrl);
  }, []);

  return {
    ...rest,
    loading,
    modalRef,
    submitResult,
    handleFinish,
    onClickSecurityPolicy,
    handleShowModal,
    handleCancel,
  };
};
