import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  useImperativeHandle,
} from 'react';
import { Flex, Modal, msgSuccess } from '@slt/base-ui';
import { ScanQRCode, type ScanQRCodeRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  iacWechatBindEmployee,
  iacWechatBindEmployeeCallback,
  type IacWechatBindEmployeeCallbackParams,
} from '@slt/services';
import { getWxScanUrlRoute } from '@slt/utils';
import type {
  StaffWechatBindModalProps,
  StaffWechatBindModalRef,
} from './StaffWechatBindModal.types';
import { parseJSON } from '@slt/base-utils';

/**
 * @name 职员绑定微信弹窗
 */
export const StaffWechatBindModal = forwardRef<
  StaffWechatBindModalRef,
  StaffWechatBindModalProps
>((props, ref) => {
  const { reload } = props;

  const scanQRCodeRef = useRef<ScanQRCodeRef>(null);
  const [showBindModal, setShowBindModal] = useState(false);
  const [staffId, setStaffId] = useState<number | string>('');

  const handleCancel = useCallback(() => {
    setShowBindModal(false);
    setStaffId('');
  }, []);

  const onGetQRCodeUrl = useCallback(async () => {
    const urlRoute = getWxScanUrlRoute({
      employeeId: staffId + '',
      type: 'staffBindScan',
    });
    const res = await net.fetch(
      iacWechatBindEmployee({ urlRoute, employeeId: staffId }),
    );
    const { success, data } = res;
    if (success && data) {
      return { success: true, data };
    }

    return { success: false };
  }, [staffId]);

  const handleGetScanResult = useCallback(async () => {
    const scanStr = sessionStorage.getItem('staffBindScan');
    sessionStorage.removeItem('staffBindScan');
    const params = parseJSON<IacWechatBindEmployeeCallbackParams>(
      scanStr || '',
    );
    if (!params) {
      return false;
    }

    const res = await net.fetch(iacWechatBindEmployeeCallback(params));
    if (res.success) {
      msgSuccess('绑定成功');
      handleCancel();
      reload?.();
      return true;
    }
    return false;
  }, [reload, handleCancel]);

  const handleShowModal = useCallback(
    (id: number | string, scanned?: boolean) => {
      setShowBindModal(true);
      setStaffId(id);
      setTimeout(() => {
        if (scanned) {
          // 已扫码，获取绑定结果
          scanQRCodeRef.current?.scanResult();
        } else {
          scanQRCodeRef.current?.refresh();
        }
      }, 100);
    },
    [],
  );

  useImperativeHandle(ref, () => ({
    onShowModal: handleShowModal,
  }));

  return (
    <>
      <Modal
        type="edit"
        title="绑定微信登录"
        open={showBindModal}
        footer={false}
        bodyProps={{ style: { overflow: 'hidden' } }}
        onCancel={handleCancel}
      >
        <Flex justify="center" align="center" className="h-[450px]">
          <ScanQRCode
            ref={scanQRCodeRef}
            onGetQRCodeUrl={onGetQRCodeUrl}
            onGetScanResult={handleGetScanResult}
          />
        </Flex>
      </Modal>
    </>
  );
});
