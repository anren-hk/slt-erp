import { Flex, Modal, Tag, Typography } from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { BizTable, type BizTableColumnType } from '@slt/biz-ui';
import {
  stockPlatformStatementReceiveDetail,
  type PlatformStatementPageDataDTO,
  type PlatformStatementReceiveDetailDTO,
} from '@slt/services';
import { retainNumberTwoDecimalV2 } from '@slt/base-utils';
import { StatementTypeEnum } from '../../data';
import { useMutation } from '@slt/net-query';
import { sum } from 'lodash-es';
import { PLACEHOLDER } from '@slt/utils';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { OrderDetails as AfterSaleOrderDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';

type Props = {
  record: PlatformStatementPageDataDTO;
};

enum DetailTypeEnum {
  销售 = 1,
  售后 = 2,
}

export const PlatformOrderDetailModal = (props: Props) => {
  const { record } = props;
  const { id = '', statementType, amount: recordAmount } = record;

  const { mutate, data: res } = useMutation(
    stockPlatformStatementReceiveDetail,
  );
  const { data: dataSource = [] } = res || {};

  const isSaleType = useMemo(
    () => statementType === StatementTypeEnum.销售,
    [statementType],
  );

  const orderTypeText = useMemo(
    () => (isSaleType ? '订单' : '售后'),
    [isSaleType],
  );

  const columns = useMemo(
    (): BizTableColumnType<PlatformStatementReceiveDetailDTO>[] => [
      {
        key: 'detailType',
        title: '类型',
        render: (value) => DetailTypeEnum[value],
      },
      {
        key: 'sourceExtOriginalId',
        title: isSaleType ? '原始订单号' : '线上售后单号',
        width: 140,
      },
      {
        key: 'orderId',
        title: isSaleType ? '内部订单号' : '售后订单号',
        width: 140,
        render: (_, record) => {
          const { orderId } = record;
          if (!orderId) {
            return PLACEHOLDER;
          }

          return isSaleType ? (
            <OrderDetails saleOrderId={orderId} text={orderId} />
          ) : (
            <AfterSaleOrderDetails saleOrderId={orderId} text={orderId} />
          );
        },
      },
      {
        key: 'orderStatusDesc',
        title: isSaleType ? '订单状态' : '售后状态',
      },
      {
        key: 'platformAmount',
        title: '平台原始金额',
        tooltips: `${isSaleType ? '订单取平台原始商家实收，售后金额' : ''}取平台退款金额`,
        width: 120,
      },
      {
        key: 'amount',
        title: isSaleType ? '订单金额/售后金额' : '售后金额',
        tooltips: `${isSaleType ? '订单金额取平台系统的商家实收，售后金额' : ''}取系统的退款金额（应退金额）`,
        width: 170,
        render: (_, record) => {
          const { amount, detailType } = record;
          return (
            <Flex align="center">
              {detailType === DetailTypeEnum.售后 ? (
                <Tag color="red">结算前退款</Tag>
              ) : null}
              <Typography.Text>{amount}</Typography.Text>
            </Flex>
          );
        },
      },
    ],
    [isSaleType],
  );

  // 计算合计金额
  const { totalPlatformAmount, totalAmount } = useMemo(() => {
    const totalPlatformAmount = retainNumberTwoDecimalV2(
      sum(dataSource.map((r) => Number(r?.platformAmount) || 0)),
    );
    const totalAmount = retainNumberTwoDecimalV2(
      sum(dataSource.map((r) => Number(r?.amount) || 0)),
    );

    return {
      totalPlatformAmount,
      totalAmount,
    };
  }, [dataSource]);

  const handleInit = useCallback(() => {
    if (id && statementType) {
      void mutate({ id, statementType });
    }
  }, [id, mutate, statementType]);

  return (
    <Modal
      type="view"
      title={`${orderTypeText}应收详情`}
      cancelText="关闭"
      size="xl"
      okButtonProps={{ style: { display: 'none' } }}
      trigger={
        <Typography.Link onClick={handleInit}>{recordAmount}</Typography.Link>
      }
    >
      <Typography.Text>
        注：详情仅展示跟该{isSaleType ? '订单' : '售后单'}应收相关的
        {orderTypeText}明细
      </Typography.Text>
      <BizTable
        search={false}
        table={{
          id: '1765181984640',
          columns,
          rowKey: 'id',
          rowSelection: false,
          scroll: { y: 450 },
          dataSource,
          pagination: false,
        }}
        requestConfig={false}
        summaryData={{
          amount: totalAmount,
          platformAmount: totalPlatformAmount,
        }}
      />
    </Modal>
  );
};
