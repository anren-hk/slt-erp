import { Flex, LeftOutlined } from '@slt/base-ui';
import { ScanQRCode } from '@slt/biz-ui';
import { useScanQRCodeLogin } from './useScanQRCodeLogin';
import type { ScanQRCodeLoginProps } from './ScanQRCodeLogin.types';

export const ScanQRCodeLogin = (props: ScanQRCodeLoginProps) => {
  const {
    scanQRCodeRef,
    handleGetLoginScanCallback,
    onBackLogin,
    handleGetQRCodeUrl,
  } = useScanQRCodeLogin(props);

  return (
    <Flex vertical align="center" className="h-full pb-[36px] pt-[60px]">
      <Flex vertical justify="center" align="center" className="w-full flex-1">
        <ScanQRCode
          ref={scanQRCodeRef}
          onGetQRCodeUrl={handleGetQRCodeUrl}
          onGetScanResult={handleGetLoginScanCallback}
        />
      </Flex>
      <a onClick={onBackLogin}>
        <LeftOutlined />
        &nbsp;返回账号密码登录
      </a>
    </Flex>
  );
};
