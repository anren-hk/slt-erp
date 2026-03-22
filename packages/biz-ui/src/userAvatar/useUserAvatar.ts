import { useCallback, useEffect, useMemo, useState } from 'react';
import { msgError, useAuthProps } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { UploadFile, UploadSuccessResponse } from '@slt/upload-core';
import { iacErpChangeType, userEditPhoto } from '@slt/services';
import { LoginType, UserType, echoUploadImg } from '@slt/utils';
import type { UserAvatarProps } from './UserAvatar.types';

export const useUserAvatar = (params: UserAvatarProps) => {
  const { type, loginUserInfo, onUpdate } = params;
  const {
    smallPhoto = '',
    tenantType,
    wxBind = false,
    admin = false,
  } = loginUserInfo || {};

  /** 是否为运营后台的个人中心 */
  const isBackend = useMemo(() => type === 'backend', [type]);
  /** 是否是印刷厂 */
  const printingHouse = useMemo(
    () => tenantType === UserType['印刷厂'],
    [tenantType],
  );

  /** 登录账号是否为供应商角色 */
  const isSupplier = useMemo(
    () => tenantType === UserType['供应商'],
    [tenantType],
  );

  /** 企业信息权限 */
  const { hasAuth: showEnterpriseInfo } = useAuthProps({
    authId: '6013',
  });

  const [open, setOpen] = useState(false);
  const [headerValue, setHeaderValue] = useState<UploadFile>();
  const [activeKey, setActiveKey] = useState(LoginType.AccountPwd + '');

  const { mutate: changeRoleMutate } = useMutation(iacErpChangeType);

  useEffect(() => {
    if (smallPhoto) {
      const info = echoUploadImg(smallPhoto);
      setHeaderValue(info);
    }
  }, [smallPhoto]);

  const handleShowModal = useCallback(() => {
    onUpdate?.();
    setOpen(true);
  }, [onUpdate]);

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleUploadHeader = useCallback(
    async (params: { file: UploadFile; success: UploadSuccessResponse }) => {
      const { file, success } = params;
      if (success?.fileUrl) {
        const res = await userEditPhoto({ smallPhoto: success?.fileUrl });
        if (res.success) {
          setHeaderValue(file);
          onUpdate?.();
        }
      } else {
        msgError('上传失败');
      }
    },
    [onUpdate],
  );

  const handleSwitchRole = useCallback(async () => {
    const res = await changeRoleMutate({
      tenantType: isSupplier ? UserType['客户'] : UserType['供应商'],
    });
    if (res.success) {
      // 切换角色后重置到首页
      window.location.href = '/index';
    }
  }, [isSupplier, changeRoleMutate]);

  const handleTabsChange = useCallback((value: string) => {
    setActiveKey(value);
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem('userBindScan')) {
      // sessionStorage存在个人中心绑定微信扫码参数
      setOpen(true);
      setActiveKey(LoginType.WechatQrCode + '');
    }
  }, []);

  return {
    ...params,
    open,
    isBackend,
    printingHouse,
    headerValue,
    isSupplier,
    activeKey,
    wxBind,
    admin,
    handleShowModal,
    handleCancel,
    handleUploadHeader,
    handleSwitchRole,
    handleTabsChange,
    showEnterpriseInfo,
  };
};
