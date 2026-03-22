/**
 * 结算详情弹窗组件
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Typography } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { formatNumToThousands, retainNumberTwoDecimal } from '@slt/base-utils';
import type { SettlementDetailDTO } from '@slt/services';

// 临时的金额格式化函数
const formatMoney = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return '0.00';
  }

  const formattedValue = retainNumberTwoDecimal(Number(value)).toFixed(2);
  return formatNumToThousands(formattedValue);
};

import { financeSettlementDetailPage } from '@slt/services';
import type { SettlementDetailModalProps } from '../../types';
import { useSettlementDetailColumns } from './columns';

const SettlementDetailModal: React.FC<SettlementDetailModalProps> = ({
  visible,
  onClose,
  billInfo,
}) => {
  const { columns } = useSettlementDetailColumns();
  const { mutate: getSettlementDetail, isMutating } = useMutation(
    financeSettlementDetailPage,
  );
  const [data, setData] = useState<SettlementDetailDTO | undefined>(undefined);
  const getDetailData = useCallback(async () => {
    if (billInfo?.id) {
      const res = await getSettlementDetail({
        id: billInfo.id,
      });
      if (res.success) {
        setData(res.data);
      }
    }
  }, [billInfo?.id, getSettlementDetail]);
  useEffect(() => {
    if (visible) {
      getDetailData();
    }
  }, [getDetailData, visible]);
  return (
    <Modal
      title="单据结算详情"
      open={visible}
      type="edit"
      onCancel={onClose}
      size="l"
      okButtonProps={false}
      cancelText="关闭"
      destroyOnHidden
    >
      <BizTable
        className="min-h-[300]"
        requestConfig={{
          needHandleBatchQuery: false,
        }}
        summaryData={[
          {
            key: 'settlementAmount',
            needDecimals: 2,
          },
        ]}
        table={{
          id: 'billReceiptPaymentStatisticsDetail',
          rowKey: 'id',
          columns,
          size: 'small',
          dataSource: data,
          pagination: false,
          rowSelection: false,
          loading: isMutating,
          scroll: {
            y: 400,
          },
        }}
        search={false}
      />
    </Modal>
  );
};

export default SettlementDetailModal;
