import { Modal, Typography } from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import { BizTable, type BizTableColumnType } from '@slt/biz-ui';
import {
  stockPlatformStatementBillDetail,
  type PlatformStatementBillDetailDTO,
  type PlatformStatementPageDataDTO,
} from '@slt/services';
import { StatementTypeEnum } from '../../data';
import { useMutation } from '@slt/net-query';
import { retainNumberTwoDecimalV2 } from '@slt/base-utils';
import { sum } from 'lodash-es';

type Props = {
  record: PlatformStatementPageDataDTO;
};

export const BillDetailModal = (props: Props) => {
  const { record } = props;
  const { id, statementType, billAmount } = record;

  const { mutate, data: res } = useMutation(stockPlatformStatementBillDetail);
  const { data: dataSource = [] } = res || {};

  const isSaleType = useMemo(
    () => statementType === StatementTypeEnum.销售,
    [statementType],
  );

  const columns = useMemo(
    (): BizTableColumnType<PlatformStatementBillDetailDTO>[] => [
      {
        key: 'directionDesc',
        title: '账单方向',
        width: 'remark',
      },
      {
        key: 'recordNo',
        title: '账单记录编号',
        width: 'billNo',
      },
      {
        key: 'amount',
        title: '金额',
        width: 'common',
      },
      {
        key: 'categoryName',
        title: '账单项目',
        width: 'remark',
      },
      {
        key: 'bizDesc',
        title: '业务描述',
        width: 'remark',
      },
      {
        key: 'remark',
        title: '备注',
        width: 'remark',
      },
      {
        key: 'customRemark',
        title: '自定义备注',
        width: 'remark',
      },
    ],
    [],
  );

  // 计算合计金额
  const totalAmount = useMemo(() => {
    return retainNumberTwoDecimalV2(
      sum(dataSource.map((r) => Number(r?.amount) || 0)),
    );
  }, [dataSource]);

  const handleInit = useCallback(() => {
    if (id && statementType) {
      void mutate({ id, statementType });
    }
  }, [id, mutate, statementType]);

  return (
    <Modal
      type="view"
      title="账单详情"
      size="xl"
      cancelText="关闭"
      okButtonProps={{ style: { display: 'none' } }}
      trigger={
        <Typography.Link onClick={handleInit}>{billAmount}</Typography.Link>
      }
    >
      <Typography.Text>
        注：详情仅展示跟该订单交易{isSaleType ? '收入' : '退款'}相关的账单流水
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
        }}
      />
    </Modal>
  );
};
