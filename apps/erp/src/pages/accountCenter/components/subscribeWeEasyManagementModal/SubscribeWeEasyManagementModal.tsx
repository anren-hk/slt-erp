import type {
  SubscribeWeEasyManagementModalProps,
  SubscribeWeEasyManagementModalRef,
} from './SubscribeWeEasyManagementModal.types';
import {
  Button,
  Col,
  Condition,
  Flex,
  Modal,
  QRCode,
  Row,
  Spin,
  Typography,
} from '@slt/base-ui';
import { forwardRef, useImperativeHandle } from 'react';
import { useSubscribeWeEasyManagementModal } from './useSubscribeWeEasyManagementModal';

export const SubscribeWeEasyManagementModal = forwardRef<
  SubscribeWeEasyManagementModalRef,
  SubscribeWeEasyManagementModalProps
>((props, ref) => {
  const {
    loading,
    failButtonText = '去修改',
    modalRef,
    submitResult,
    handleFinish,
    onClickSecurityPolicy,
    onFailed,
    handleShowModal,
    handleCancel,
  } = useSubscribeWeEasyManagementModal(props);

  const { codePath, enterpriseName, legalPersonRealName, failReason } =
    submitResult || {};

  useImperativeHandle(ref, () => ({
    showModal: handleShowModal,
    onCancel: handleCancel,
  }));

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="开通微易管"
      onCancel={handleCancel}
      footer={() => (
        <Flex align="center" justify="space-between" className="w-full">
          <Condition visible={!failReason}>
            <Typography.Text>
              扫码即视为您已经同意
              <Typography.Link onClick={onClickSecurityPolicy}>
                《隐私政策协议》
              </Typography.Link>
            </Typography.Text>
            <Flex gap={8}>
              <Button onClick={handleCancel}>取消</Button>
              <Button
                type="primary"
                disabled={!codePath}
                onClick={handleFinish}
              >
                我已完成开通
              </Button>
            </Flex>
          </Condition>

          <Condition visible={!!failReason}>
            <Flex gap={8} flex={1} justify="flex-end">
              <Button onClick={handleCancel}>取消</Button>
              <Button type="primary" onClick={onFailed}>
                {failButtonText}
              </Button>
            </Flex>
          </Condition>
        </Flex>
      )}
    >
      <Flex vertical align="center" className="pt-xs">
        <Condition visible={loading}>
          <div className="mb-sm">
            <Spin spinning />
          </div>
        </Condition>
        <Condition visible={Boolean(codePath)}>
          <QRCode
            value={codePath || '-'}
            errorLevel="L"
            type="svg"
            size={200}
          />
        </Condition>
        <Condition visible={!failReason}>
          <Typography.Text className="mb-base mt-xxs text-warning">
            请法人使用微信扫码开通微易管
          </Typography.Text>
        </Condition>
        <Condition visible={Boolean(failReason)}>
          <Flex vertical className="mb-sm">
            {failReason?.split(';').map((r, i) => (
              <Typography.Text key={i} type="danger">
                {r}
              </Typography.Text>
            ))}
          </Flex>
        </Condition>
        <div className="w-full rounded-lg bg-fill-tertiary py-xxs">
          <Row>
            <Col span={10} className="text-right">
              <Typography.Text className="leading-[28px] text-text-tertiary">
                企业名称：
              </Typography.Text>
            </Col>
            <Col span={14}>
              <Typography.Text className="leading-[28px]">
                {enterpriseName}
              </Typography.Text>
            </Col>
          </Row>
          <Row>
            <Col span={10} className="text-right">
              <Typography.Text className="leading-[28px] text-text-tertiary">
                法定代表人：
              </Typography.Text>
            </Col>
            <Col span={14}>
              <Typography.Text className="leading-[28px]">
                {legalPersonRealName}
              </Typography.Text>
            </Col>
          </Row>
        </div>
      </Flex>
    </Modal>
  );
});
