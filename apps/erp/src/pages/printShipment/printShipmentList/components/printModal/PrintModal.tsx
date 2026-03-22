import { useCallback } from 'react';
import { Button, Modal, Space } from '@slt/base-ui';
import { usePrintModal } from './hooks/usePrintModal';
import { type PrintModalProps } from './types';
import { PrintStep, PrintTypeCn } from './constants';
import { PrintRepeatInfo } from './components/PrintRepeatInfo';
import { PrintOrderInfo } from './components/PrintOrderInfo';

export const PrintModal = (props: PrintModalProps) => {
  const {
    authId,
    form,
    visible,
    btnText,
    printType,
    printStep,
    printOrderInfo,
    printAssistantCheckLoading,
    checkLoading,
    previewLoading,
    printLoading,
    showModal,
    handleOk,
    handleCancel,
    handlePreview,
  } = usePrintModal(props);

  const renderContent = useCallback(() => {
    switch (printStep) {
      case PrintStep.StepPrintRepeat: {
        return <PrintRepeatInfo form={form} title={PrintTypeCn[printType]} />;
      }
      case PrintStep.StepPrintOrderInfo: {
        return <PrintOrderInfo printOrderInfo={printOrderInfo} />;
      }
      default: {
        return null;
      }
    }
  }, [form, printOrderInfo, printStep, printType]);

  const footer = useCallback(() => {
    const footerNode = (
      <Space className="mt-sm flex justify-end">
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>
        {printStep !== PrintStep.StepPrintRepeat ? (
          <Button loading={previewLoading} onClick={handlePreview}>
            打印预览
          </Button>
        ) : null}
        <Button
          type="primary"
          loading={checkLoading || printLoading}
          onClick={handleOk}
        >
          {printStep === PrintStep.StepPrintRepeat ? '继续打印' : '确认打印'}
        </Button>
      </Space>
    );

    return footerNode;
  }, [
    checkLoading,
    handleCancel,
    handleOk,
    handlePreview,
    previewLoading,
    printLoading,
    printStep,
  ]);

  return (
    <>
      <Button
        onClick={showModal}
        authId={authId}
        loading={printAssistantCheckLoading || checkLoading}
      >
        {btnText}
      </Button>
      <Modal
        type="edit"
        size="m"
        title={btnText}
        open={visible}
        destroyOnClose
        footer={footer}
        onCancel={handleCancel}
      >
        {renderContent()}
      </Modal>
    </>
  );
};
