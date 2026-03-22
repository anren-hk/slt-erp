import {
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  iacBossCustomBatchSetFinance,
  type BossCustomerManagePageVO,
} from '@slt/services';
import { useCallback, useRef, type RefObject } from 'react';
import { FinanceServiceContent } from './FinanceServiceContent';

type Props = {
  tableRef?: RefObject<BizTableRef<BossCustomerManagePageVO>>;
  reload?: () => void;
};

type FormValues = {
  openFinance?: boolean;
  openEasyInvest?: boolean;
};

export const BatchSetFinanceServiceModal = (props: Props) => {
  const { tableRef, reload } = props;
  const modalRef = useRef<ModalRef>(null);

  const [form] = Form.useForm<FormValues>();
  const openFinance = Form.useWatch('openFinance', form);

  const { mutate: saveFinanceSet } = useMutation(iacBossCustomBatchSetFinance);

  const handleBeforeTrigger = useCallback(() => {
    const selectedRows =
      tableRef?.current?.getSelectedRows()?.selectedRows || [];
    if (!selectedRows.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    form.resetFields();
    return true;
  }, [form, tableRef]);

  const handleOk = useCallback(async () => {
    const { openFinance = false, openEasyInvest } = form.getFieldsValue();
    const selectedKeys =
      tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
    const params = {
      tenantIdList: selectedKeys,
      openFinance,
      ...(openFinance ? { openEasyInvest } : {}),
    };

    const res = await saveFinanceSet(params);
    if (res.success) {
      msgSuccess('设置成功');
      reload?.();
      modalRef.current?.onClose();
    }
  }, [form, reload, saveFinanceSet, tableRef]);

  return (
    <Modal
      ref={modalRef}
      title="设置金融服务"
      type="edit"
      size="m"
      trigger={<Typography.Text>设置金融服务</Typography.Text>}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Form enableUnsavedWarning={false} form={form} labelCol={{ span: 6 }}>
        <FinanceServiceContent openFinance={openFinance} />
      </Form>
    </Modal>
  );
};
