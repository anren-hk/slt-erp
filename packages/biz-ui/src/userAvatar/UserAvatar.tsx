import {
  CaretDownOutlined,
  Dropdown,
  Flex,
  HeaderUpload,
  Modal,
  Tabs,
  Tag,
  Typography,
} from '@slt/base-ui';
import { LoginType } from '@slt/utils';
import { useMemo } from 'react';
import { WeChatBind } from '../weChatBind/WeChatBind';
import { MobileLoginInfo } from './components/mobileLoginInfo/MobileLoginInfo';
import { PasswordLoginInfo } from './components/passwordLoginInfo/PasswordLoginInfo';
import { UserHeader } from './components/userHeader/UserHeader';
import { useStyles } from './UserAvatar.style';
import type { UserAvatarProps } from './UserAvatar.types';
import { useUserAvatar } from './useUserAvatar';

/** 登录账号管理 */
export const UserAvatar = (props: UserAvatarProps) => {
  const {
    open,
    loginUserInfo,
    isBackend,
    printingHouse,
    headerValue,
    isSupplier,
    activeKey,
    wxBind,
    admin,
    showEnterpriseInfo,
    onLogout,
    onToEnterpriseInfo,
    handleShowModal,
    handleCancel,
    onUpdate,
    handleUploadHeader,
    handleSwitchRole,
    handleTabsChange,
  } = useUserAvatar(props);

  const {
    smallPhoto,
    showName = '',
    departmentName = '',
    roleNames = '',
    tenantName = '',
    showPersonalCenter,
  } = loginUserInfo || {};

  const roleNameArr = useMemo(
    () => (roleNames ? roleNames?.split(',') : []),
    [roleNames],
  );
  const { styles } = useStyles();

  return (
    <div>
      <Dropdown
        overlayStyle={{ zIndex: 9999 }}
        menu={{
          items: [
            ...(isBackend || printingHouse
              ? []
              : [
                  {
                    key: 'switchRole',
                    label: `切换为${isSupplier ? '分销商' : '供应商'}`,
                    onClick: handleSwitchRole,
                  },
                ]),
            ...(showPersonalCenter
              ? [
                  {
                    key: 'accountInfo',
                    label: '个人信息',
                    onClick: handleShowModal,
                  },
                ]
              : []),
            ...(showEnterpriseInfo
              ? [
                  {
                    key: 'enterpriseInfo',
                    label: '企业信息',
                    onClick: onToEnterpriseInfo,
                  },
                ]
              : []),
            {
              key: 'logout',
              label: '退出登录',
              onClick: onLogout,
            },
          ],
        }}
        overlayClassName={styles.user_avatar_dropdown}
      >
        <Flex className="h-[24px] cursor-pointer" align="center" gap={10}>
          <UserHeader showName={showName} smallPhoto={smallPhoto} />
          <Flex vertical className="max-w-[100px]">
            <Typography.Text
              ellipsis
              title={showName}
              className="text-text-secondary"
            >
              {showName}
            </Typography.Text>
            <Typography.Text ellipsis title={tenantName} type="secondary">
              {tenantName}
            </Typography.Text>
          </Flex>
          <CaretDownOutlined className="text-description" />
        </Flex>
      </Dropdown>

      <Modal
        title="个人信息"
        type="edit"
        open={open}
        maskArea="body"
        footer={false}
        styles={{
          mask: { zIndex: 9998 }, // 防止被tab页面下的弹窗遮住
          wrapper: { zIndex: 9999 },
          content: { maxHeight: 'calc(100vh - 100px)' },
        }}
        onCancel={handleCancel}
      >
        <div className="text-text">
          <Flex vertical align="center" gap="small" className="mb-sm">
            <HeaderUpload
              maxSingleSize={5}
              accountName={showName}
              value={headerValue ? [headerValue] : undefined}
              onSuccess={handleUploadHeader}
            />
            <span>{showName}</span>
          </Flex>
          <Flex vertical gap="small" className="mb-lg">
            <Flex>
              <span className="w-[70px] text-right">所属部门：</span>
              <span className="flex-1">{departmentName}</span>
            </Flex>
            <Flex>
              <span className="w-[70px] text-right">角色：</span>
              <span className="max-h-[158px] flex-1 overflow-y-auto">
                {roleNameArr.map((item, idx) => (
                  <Tag key={idx} className="mb-xs">
                    {item}
                  </Tag>
                ))}
              </span>
            </Flex>
          </Flex>
          {isBackend ? (
            <PasswordLoginInfo
              isBackend
              userInfo={loginUserInfo}
              onUpdate={onUpdate}
            />
          ) : (
            <Tabs
              activeKey={activeKey}
              items={[
                {
                  key: `${LoginType.AccountPwd}`,
                  label: '密码登录',
                  children: (
                    <PasswordLoginInfo
                      isBackend={false}
                      userInfo={loginUserInfo}
                      onUpdate={onUpdate}
                    />
                  ),
                },
                {
                  key: `${LoginType.VerifyCode}`,
                  label: '验证码登录',
                  children: (
                    <MobileLoginInfo
                      userInfo={loginUserInfo}
                      onUpdate={onUpdate}
                    />
                  ),
                },
                {
                  key: `${LoginType.WechatQrCode}`,
                  label: '绑定微信登录',
                  children: <WeChatBind isBound={wxBind} onUpdate={onUpdate} />,
                },
              ]}
              onChange={handleTabsChange}
            />
          )}
        </div>
      </Modal>
    </div>
  );
};
