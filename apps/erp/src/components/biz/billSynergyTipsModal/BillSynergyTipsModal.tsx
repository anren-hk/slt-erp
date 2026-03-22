import React, {
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { ApiSelect, Form, Input, Modal } from '@slt/base-ui';
import {
  basicFinanceSettleAccountSynergySearchInput,
  type TenantSynergyConf,
} from '@slt/services';
import { type CommonRecord } from '@slt/base-utils';
import { MerchantType, FinanceBillStatusType } from '@slt/utils';
import type { FinanceAdvanceFinanceBillFrom } from '@/pages/receivedAndPayBillDetail/types';

type Props = {
  merchantType: MerchantType;
  onFinish: (
    values: FinanceAdvanceFinanceBillFrom,
    billStatus: FinanceBillStatusType,
  ) => void;
};

type FormValues = {
  /** 对方收款账户id */
  nextBillAccountId?: string;
  /** 对方收款账户(手动输入) */
  nextBillRemark?: string;
};

type ShowModalParams = {
  /** 表单字段值 */
  values: CommonRecord;
  /** 单据状态(暂存/提交) */
  billStatus: FinanceBillStatusType;
  /** 协同信息 */
  synergyInfo?: TenantSynergyConf;
};

export type BillSynergyTipsModalRef = {
  showModal: (params: ShowModalParams) => void;
};

export const BillSynergyTipsModal = forwardRef<BillSynergyTipsModalRef, Props>(
  (props, ref) => {
    const { merchantType, onFinish } = props;
    const [form] = Form.useForm<FormValues>();

    const saveBillStatus = useRef<FinanceBillStatusType>();
    const synergyInfoRef = useRef<TenantSynergyConf>();
    const { allowGetAccountInfo = false, merchantId: merchantBaseInfoId } =
      synergyInfoRef.current || {};

    const [open, setOpen] = useState(false);
    const [billFormValues, setBillFormValues] = useState<CommonRecord>();

    const customerText = useMemo(
      () => (merchantType === MerchantType.SUPPLIER ? '供应商' : '客户'),
      [merchantType],
    );

    const handleShowModal = useCallback((params: ShowModalParams) => {
      const { values, synergyInfo, billStatus } = params;
      setOpen(true);
      setBillFormValues(values);
      synergyInfoRef.current = synergyInfo;
      saveBillStatus.current = billStatus;
    }, []);

    const handleCancel = useCallback(() => {
      setOpen(false);
      setBillFormValues(undefined);
    }, []);

    const handleFinish = useCallback(
      (values: FormValues) => {
        if (!billFormValues) {
          return;
        }

        onFinish(
          { ...billFormValues, ...values } as FinanceAdvanceFinanceBillFrom,
          saveBillStatus.current ?? FinanceBillStatusType['暂存'],
        );
        handleCancel();
      },
      [billFormValues, onFinish, handleCancel],
    );

    useImperativeHandle(ref, () => ({
      showModal: handleShowModal,
    }));

    return (
      <Modal
        type="view"
        title="提示"
        open={open}
        destroyOnClose
        onOk={() => form.submit()}
        onCancel={handleCancel}
      >
        <div className="mb-base rounded-outer bg-primary-bg p-sm text-text">
          当前{customerText}为协同{customerText}，此单据会自动推送
          {billFormValues?.customer?.label ?? ''}，并为
          {customerText}自动生成单据，建议补充对方账户信息，便于协同。
        </div>
        <Form
          enableUnsavedWarning={false}
          requiredMark={false}
          form={form}
          onFinish={handleFinish}
        >
          {allowGetAccountInfo ? (
            <Form.Item label="对方收款账户" name="nextBillAccountId">
              <ApiSelect
                placeholder="请选择"
                params={{ merchantType, merchantBaseInfoId }}
                request={basicFinanceSettleAccountSynergySearchInput}
              />
            </Form.Item>
          ) : (
            <Form.Item label="对方收款账户" name="nextBillRemark">
              <Input placeholder="请输入" maxLength={50} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    );
  },
);
