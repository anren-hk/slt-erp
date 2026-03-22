import type { ModalProps } from '@slt/base-ui';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  Modal,
  msgSuccess,
} from '@slt/base-ui';
import { baseInfoConfigs, cooperationInviteConfigs } from './formConfig';
import useInviteSupplierProcess from './useInviteSupplierProcess';

import { useCallback } from 'react';
import { useMutation } from '@slt/net-query';
import {
  basicDistributorMerchantCheckAlreadyExistRelation,
  distributorMerchantToCooperation,
} from '@slt/services';
import { InviteConfirmModal } from '@/components/biz';

type Props = {
  //
};

const InviteSupplierProcessModal = (props: Props) => {
  const {
    code,
    echoFormValues,
    form,
    formInvite,
    open,
    step,
    setStep,
    onSubmit,
    onCancel,
    isMutating,
  } = useInviteSupplierProcess();
  const { cooperationRelationId } = echoFormValues;

  const { mutate: checkAlreadyExistRelation } = useMutation(
    basicDistributorMerchantCheckAlreadyExistRelation,
  );

  const { mutate: toCooperation } = useMutation(
    distributorMerchantToCooperation,
  );

  // 合作接口
  const handleCooperation = useCallback(
    async (decodedCode: string, relationId?: string) => {
      const res = await toCooperation({
        inviteCode: decodedCode,
        relationId,
      });

      if (res.success) {
        onCancel();
        msgSuccess('接受邀请成功');
      }

      if (res.code === 400) {
        onCancel();
      }
    },
    [onCancel, toCooperation],
  );

  // 点击确认
  const handleOnOk = useCallback(
    async (decodedCode: string) => {
      const formData = formInvite.getFieldsValue(true);
      const { value } = formData.merchantCustomName || {};
      const relationId = value ? JSON.parse(value)?.relationId : undefined;

      await handleCooperation(decodedCode, relationId); // 调用处理合作的函数
    },
    [formInvite, handleCooperation],
  );

  // 客户合作列表
  const showModal = useCallback(
    (decodedCode: string) => {
      Modal.confirm({
        title: '合作邀请',
        icon: null,
        content: (
          <>
            <div>
              请确认是否关联系统已有的客户数据，未关联将新增一条客户信息
            </div>
            <Form
              name="platformTypeManagement"
              labelWidth={90}
              form={formInvite}
              enableUnsavedWarning={false}
            >
              <ConfigForm list={cooperationInviteConfigs} proportion={1} />
            </Form>
          </>
        ),
        onOk: async () => {
          await handleOnOk(decodedCode);
        },
      });
    },
    [formInvite, handleOnOk],
  );

  const acceptInvite = useCallback(async () => {
    const decodedCode = decodeURIComponent(code); // 预先解码code
    const res = await checkAlreadyExistRelation({
      code: decodedCode,
    });

    if (res?.data === false) {
      showModal(decodedCode);
    } else if (res.data === true) {
      await handleCooperation(decodedCode); // 如果已经存在关系，直接处理合作
    }
  }, [code, checkAlreadyExistRelation, showModal, handleCooperation]);

  const renderFooter: ModalProps['footer'] = () => {
    return (
      <>
        <Button key="prev" onClick={() => setStep(0)}>
          上一步
        </Button>
        <Button
          key="ok"
          type="primary"
          loading={isMutating}
          onClick={() => onSubmit()}
        >
          确定
        </Button>
      </>
    );
  };

  return (
    <Modal
      type="edit"
      size={step == 0 ? 's' : 'l'}
      title="合作邀请"
      footer={step === 0 ? false : renderFooter}
      onCancel={onCancel}
      open={open}
      {...props}
    >
      {step === 0 ? (
        <InviteConfirmModal
          type="supply"
          inviteName={echoFormValues?.merchantCustomName}
          cooperationRelationId={cooperationRelationId}
          onAccept={cooperationRelationId ? acceptInvite : () => setStep(1)}
          onCancel={onCancel}
        />
      ) : (
        <Form
          autoFocusField
          labelWidth={100}
          form={form}
          id="inviteSupplierProcess"
          labelAlign="right"
          initialValues={{
            lastProxyDelivery: false,
          }}
        >
          <Flex vertical gap={12}>
            <ConfigForm proportion={2} isShowAll list={baseInfoConfigs} />
          </Flex>
        </Form>
      )}
    </Modal>
  );
};

export default InviteSupplierProcessModal;
