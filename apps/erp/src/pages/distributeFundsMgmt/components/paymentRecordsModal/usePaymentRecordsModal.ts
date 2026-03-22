import { useCallback, useMemo, useRef } from 'react';
import type { PaymentRecordsModalProps } from './PaymentRecordsModal.types';
import type { ModalRef } from '@slt/base-ui';
import type { BizTableColumnType, BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

export const usePaymentRecordsModal = (props: PaymentRecordsModalProps) => {
  const modalRef = useRef<ModalRef>(null);
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const columns = useMemo(() => {
    return [
      { title: '生成流水时间', dataIndex: 'gmtCreate' },
      { title: '交易类型', dataIndex: 'tradeTypeName' },
      {
        title: '交易方',
        dataIndex: 'tradeChannelAccountName',
      },
      { title: '商品名称', dataIndex: 'goodsName' },
      { title: '收支金额(元)', dataIndex: 'tradeAmount' },
      {
        title: '账户余额(元)',
        dataIndex: 'availableBalance',
      },
    ] as BizTableColumnType<CommonRecord>[];
  }, []);

  const handleShowModal = useCallback(() => {
    modalRef.current?.onOpen();
  }, []);

  const handleCancel = useCallback(() => {
    modalRef.current?.onClose();
  }, []);

  const handleReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  return {
    ...props,
    modalRef,
    tableRef,
    columns,
    handleShowModal,
    handleCancel,
    handleReload,
  };
};
