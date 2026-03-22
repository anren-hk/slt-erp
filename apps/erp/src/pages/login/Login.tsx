import { Alert } from '@slt/base-ui';
import { RegisterLoginLayout } from '@slt/biz-ui';
import { useCallback } from 'react';
import BrowserCompatibility from '../browserCompatibility/browserCompatibility';
import { FindPwdForm } from './components/findPwdForm/FindPwdForm';
import { LoginForm } from './components/loginForm/LoginForm';
import { ScanQRCodeLogin } from './components/scanQRCodeLogin/ScanQRCodeLogin';
import { SwitchLoginIcon } from './components/switchLoginIcon/SwitchLoginIcon';
import { LoginPageOperate, LoginType } from './constants';
import { useLogin } from './useLogin';

export default function Login() {
  const {
    loginType,
    currentOperate,
    showInviteAlert,
    setCurrentOperate,
    setLoginType,
    handleLoginSuccess,
  } = useLogin();

  const renderContent = useCallback(() => {
    if (currentOperate === LoginPageOperate.Login) {
      switch (loginType) {
        case LoginType.WechatQrCode: {
          return (
            <ScanQRCodeLogin
              onBackLogin={() => {
                setLoginType(LoginType.AccountPwd);
              }}
              onLoginSuccess={handleLoginSuccess}
            />
          );
        }
        default: {
          return (
            <LoginForm
              loginType={loginType}
              setLoginType={setLoginType}
              setCurrentOperate={setCurrentOperate}
              onLoginSuccess={handleLoginSuccess}
            />
          );
        }
      }
    } else if (currentOperate === LoginPageOperate.FindPwd) {
      // 找回密码
      return (
        <FindPwdForm
          loginType={loginType}
          onBackLogin={() => {
            setCurrentOperate(LoginPageOperate.Login);
          }}
        />
      );
    }

    return null;
  }, [
    currentOperate,
    loginType,
    setCurrentOperate,
    setLoginType,
    handleLoginSuccess,
  ]);

  return (
    <>
      <RegisterLoginLayout type="login">
        {showInviteAlert ? (
          <Alert
            showIcon
            style={{ translate: '-50% 0' }}
            className="!fixed left-1/2 top-[24px]"
            message="请先登录账号，登录后才可审核客户合作邀请"
          />
        ) : null}
        <div className="relative h-full w-full">
          {currentOperate === LoginPageOperate.FindPwd ? null : (
            <SwitchLoginIcon
              loginType={loginType}
              setLoginType={setLoginType}
            />
          )}
          {renderContent()}
        </div>
      </RegisterLoginLayout>
      <BrowserCompatibility />
    </>
  );
}
