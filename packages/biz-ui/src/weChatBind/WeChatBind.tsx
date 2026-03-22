import type { WeChatBindProps } from './WeChatBind.types';
import { useWeChatBind } from './useWeChatBind';
import { ScanQRCode } from '../scanQRCode/ScanQRCode';
import { Button, Flex, Image } from '@slt/base-ui';
import { weChatBondImgUrl } from '@slt/utils';

export const WeChatBind = (props: WeChatBindProps) => {
  const {
    defaultQRCodeUrl = '',
    isBound = false,
    scanQRCodeRef,
    unbindLoading,
    onGetQRCodeUrl,
    handleUnbind,
    handleGetScanResult,
  } = useWeChatBind(props);

  return (
    <>
      <Flex
        vertical
        align="center"
        justify="center"
        gap="middle"
        className={isBound ? 'h-full' : '!hidden'}
      >
        <Image src={weChatBondImgUrl} height={72} preview={false} />
        <Button
          color="danger"
          variant="outlined"
          size="small"
          loading={unbindLoading}
          onClick={handleUnbind}
        >
          解除绑定
        </Button>
      </Flex>
      <div className={isBound ? '!hidden' : 'h-full'}>
        <ScanQRCode
          ref={scanQRCodeRef}
          defaultQRCodeUrl={defaultQRCodeUrl}
          onGetQRCodeUrl={onGetQRCodeUrl}
          onGetScanResult={handleGetScanResult}
        />
      </div>
    </>
  );
};
