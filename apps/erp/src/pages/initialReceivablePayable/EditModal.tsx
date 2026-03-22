import {
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Typography,
  type AuthId,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  financeOpeningPayReceivCheckUpdate,
  financeOpeningPayReceivUpdate,
  OpeningPayReceiveCharacterType,
} from '@slt/services';
import { maxInputPrice, negativeInputPrice } from '@slt/utils';
import { Fragment, useCallback, useMemo, useState } from 'react';
import type { EditModalFormData } from './types';

type Props = {
  authId?: AuthId;
  record: CommonRecord;
  charactarType: OpeningPayReceiveCharacterType;
  reload: () => Promise<void>;
};

/**
 * @description 修改期初
 * @author anye
 * @date 2025-01-13
 */
export const EditModal = (props: Props) => {
  const { record, authId, charactarType, reload } = props;
  const {
    id: recordId,
    charactarName,
    charactarNo,
    accountsReceivPay,
    advancesReceivPay,
  } = record;
  const payReceiveText =
    charactarType === OpeningPayReceiveCharacterType['客户期初应收']
      ? '收'
      : '付';

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<EditModalFormData>();

  const { data: updateErrMsg, isLoading: checkingCanUpdate } = useQuery(
    financeOpeningPayReceivCheckUpdate({ id: recordId, charactarType }),
    { queryOptions: { enabled: !!recordId && modalOpen } },
  );

  const { mutate: mutateUpdate } = useMutation(financeOpeningPayReceivUpdate);

  const nameItem = useMemo((): { label: string; placeholder: string } => {
    switch (charactarType) {
      case OpeningPayReceiveCharacterType['供应商期初应付']:
        return { label: '供应商', placeholder: '供应商名称 / 供应商编码' };
      case OpeningPayReceiveCharacterType['物流公司期初应付']:
        return { label: '物流公司', placeholder: '物流名称 / 物流编码' };
      case OpeningPayReceiveCharacterType['客户期初应收']:
        return { label: '客户', placeholder: '客户名称 / 客户编码' };
    }
  }, [charactarType]);

  const echoData = useCallback(() => {
    form.setFieldsValue({
      characterInfo: `${charactarName} / ${charactarNo}`,
      accountsReceivPay: Number(accountsReceivPay),
      advancesReceivPay: Number(advancesReceivPay),
    });
  }, [accountsReceivPay, advancesReceivPay, charactarName, charactarNo, form]);

  const showModal = useCallback(() => {
    setModalOpen(true);

    echoData();
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: EditModalFormData) => {
      const { accountsReceivPay, advancesReceivPay } = values;

      setConfirmLoading(true);
      const { data } = await mutateUpdate({
        id: recordId,
        charactarType,
        accountsReceivPay: accountsReceivPay || 0,
        advancesReceivPay: advancesReceivPay || 0,
      });
      setConfirmLoading(false);

      if (data) {
        message.success('保存成功');
        reload();
        closeModal();
      }
    },
    [charactarType, closeModal, mutateUpdate, recordId, reload],
  );

  return (
    <Fragment>
      <Typography.Link authId={authId} onClick={showModal}>
        修改期初
      </Typography.Link>

      <Modal
        type="edit"
        title="修改期初"
        open={modalOpen}
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="保存"
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <Form
          form={form}
          labelWidth={66}
          loading={checkingCanUpdate}
          enableUnsavedWarning={false}
          onFinish={onFormFinish}
        >
          <Form.Item label={nameItem.label} name="characterInfo">
            <Input disabled placeholder={nameItem.placeholder} />
          </Form.Item>

          <Form.Item
            label={`期初应${payReceiveText}款`}
            name="accountsReceivPay"
            extra={
              updateErrMsg ? (
                <Typography.Text>{updateErrMsg}</Typography.Text>
              ) : null
            }
          >
            <InputNumber
              min={negativeInputPrice}
              max={maxInputPrice}
              precision={2}
              placeholder="请输入"
              disabled={!!updateErrMsg}
            />
          </Form.Item>

          <Form.Item
            label={`期初预${payReceiveText}款`}
            name="advancesReceivPay"
          >
            <InputNumber
              min={negativeInputPrice}
              max={maxInputPrice}
              precision={2}
              placeholder="请输入"
            />
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
};
