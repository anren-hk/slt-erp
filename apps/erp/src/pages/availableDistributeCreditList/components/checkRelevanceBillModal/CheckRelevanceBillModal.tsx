import React, { useCallback, useMemo, useState } from 'react';
import { Modal, Typography } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  billSalePageQuery,
  financeAnonFindFinanceBill,
  omsSaleOrderDetail,
  type FinanceAccountChangeReportSupplierChangesDTO,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { basicColumns, billShowColumnKeys, saleOrderColumns } from './data';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { EntryChangeType, ExpenditureChangeType } from '../../data';

type Props = {
  record: FinanceAccountChangeReportSupplierChangesDTO;
};

const orderChangeType = [
  ExpenditureChangeType['订单支付'],
  EntryChangeType['订单退款'],
];

export const CheckRelevanceBillModal = (props: Props) => {
  const { record } = props;
  const { billNo = '', billId = '', billType, merchantId, changeType } = record;

  const [dataSource, setDataSource] = useState<CommonRecord[]>([]);

  /** 是否为销售订单 */
  const isSalesOrder = useMemo(
    () => changeType && orderChangeType.includes(changeType),
    [changeType],
  );

  const columns = useMemo(() => {
    if (isSalesOrder) {
      // 销售订单
      return saleOrderColumns;
    }

    switch (billType) {
      case BillTypeEnum.销售出库单:
      case BillTypeEnum.销售退货单:
      case BillTypeEnum.费用单:
      case BillTypeEnum.其他收入单:
        return basicColumns.filter((r) =>
          billShowColumnKeys.cost.includes(r.key),
        );

      case BillTypeEnum.信用额度变更单:
        return basicColumns.filter((r) =>
          billShowColumnKeys.credit.includes(r.key),
        );

      case BillTypeEnum.预收款单:
      case BillTypeEnum.预付款单:
        return basicColumns.filter((r) =>
          billShowColumnKeys.advance.includes(r.key),
        );

      case BillTypeEnum.收款单:
        return basicColumns.filter((r) =>
          billShowColumnKeys.receive.includes(r.key),
        );

      case BillTypeEnum.付款单:
        return basicColumns.filter((r) =>
          billShowColumnKeys.payment.includes(r.key),
        );

      default:
        return basicColumns;
    }
  }, [billType, isSalesOrder]);

  /** 查看销售出库单、销售退货单关联单据 */
  const handleGetSaleOrderDataSource = useCallback(async () => {
    const params = {
      page: 1,
      pageSize: 200,
      billType,
      no: billNo,
      consumerId: merchantId,
    };
    const res = await net.fetch(billSalePageQuery(params));
    if (res.success && res.data) {
      setDataSource(res.data?.list ?? []);
    }
  }, [billNo, billType, merchantId]);

  /** 查看销售订单关联单据 */
  const handleGetOrderDataSource = useCallback(async () => {
    const params = { saleOrderId: billId };
    const res = await net.fetch(omsSaleOrderDetail(params));
    if (res.success && res.data) {
      setDataSource([{ ...res.data }]);
    }
  }, [billId]);

  /** 查看预收付款单、收付款单、信用额度变更单、费用单、其他收入单关联单据 */
  const handleGetFinanceBillDataSource = useCallback(async () => {
    if (!billId) {
      return;
    }

    const res = await net.fetch(financeAnonFindFinanceBill({ id: billId }));
    if (res.success && res.data) {
      const { totalAmount, prePayment, deptAmount } = res.data;
      setDataSource([
        {
          ...res.data,
          discountTotalAmount: totalAmount, // 单据金额
          preReceived: prePayment, // 收款单-使用预收款金额
          receivedArrears: deptAmount, // 费用单、其他收入单-本单欠款
        },
      ]);
    }
  }, [billId]);

  const handleCheck = useCallback(() => {
    if (isSalesOrder) {
      // 销售订单
      void handleGetOrderDataSource();
      return;
    }

    switch (billType) {
      case BillTypeEnum.销售出库单:
      case BillTypeEnum.销售退货单:
        void handleGetSaleOrderDataSource();
        break;
      case BillTypeEnum.费用单:
      case BillTypeEnum.其他收入单:
      case BillTypeEnum.信用额度变更单:
      case BillTypeEnum.预收款单:
      case BillTypeEnum.预付款单:
      case BillTypeEnum.收款单:
      case BillTypeEnum.付款单:
        void handleGetFinanceBillDataSource();
        break;
    }
  }, [
    billType,
    isSalesOrder,
    handleGetFinanceBillDataSource,
    handleGetOrderDataSource,
    handleGetSaleOrderDataSource,
  ]);

  return (
    <Modal
      type="view"
      size="xl"
      footer={false}
      title="查看关联单据"
      trigger={
        <Typography.Link onClick={handleCheck}>查看关联单据</Typography.Link>
      }
    >
      <BizTable
        search={false}
        table={{
          id: 'availableCreditCheckRelevanceBillDetailTable',
          rowKey: 'id',
          columns,
          rowSelection: false,
          scroll: { y: 500 },
          dataSource,
        }}
        requestConfig={false}
      />
    </Modal>
  );
};
