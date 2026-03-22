import { CheckBeforeEdit, DeleteReceipt } from '@/components/biz';
import {
  SettlementDetailTypeEnum,
  SettlementTypeByClientEnum,
} from '@/pages/receivedAndPayBillDetail/types';
import { TableOperationGroup, Typography } from '@slt/base-ui';
import type { BizTableColumnType, BizTableRef } from '@slt/biz-ui';
import {
  financeExpenseAndOtherIncomeBillDelete,
  financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck,
  financeExpenseAndOtherIncomeBillDeleteTask,
  financeReceiveAndPaymentBillCheckUpdateOrDelete,
  financeReceiveAndPaymentBillDeleteV2,
  type FinanceBillDTO,
} from '@slt/services';
import {
  BillOriginType,
  FinanceBillStatusType,
  BillTypeEnum,
  SynergyStatusType,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo, type RefObject } from 'react';

export type BaseBillType =
  | BillTypeEnum.费用单
  | BillTypeEnum.其他收入单
  | BillTypeEnum.付款单
  | BillTypeEnum.收款单;

const showOperationBtnMap = (record: FinanceBillDTO) => {
  const { billStatus, synergyStatus, createType } = record;
  const isSynergyBill = !isNil(synergyStatus);

  const basicMap = {
    showEdit: true,
    showDelete: true,
    showPass: false,
    showReject: false,
  };

  if (isSynergyBill) {
    basicMap.showEdit = billStatus === FinanceBillStatusType['暂存'];
    basicMap.showDelete = synergyStatus === SynergyStatusType['审核不通过'];
    basicMap.showPass =
      createType === BillOriginType['协同创建'] &&
      billStatus === FinanceBillStatusType['暂存'];
    basicMap.showReject =
      createType === BillOriginType['协同创建'] &&
      billStatus === FinanceBillStatusType['暂存'];
  }

  return basicMap;
};

export const useColumns = ({
  tableRef,
  type,
  onDeleteSuccess,
  authIdObj,
  tableColumns,
  toDetailPage,
  toSettlePage,
}: {
  tableRef: RefObject<BizTableRef<FinanceBillDTO>>;
  type: BaseBillType;
  onDeleteSuccess: (successData?: { taskId?: string } | boolean) => void;
  authIdObj?: Record<string, string>;
  tableColumns: BizTableColumnType<FinanceBillDTO>[];
  toDetailPage: (id: string) => void;
  toSettlePage?: (id: string) => void;
}) => {
  const beforeCheckRequest = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return financeReceiveAndPaymentBillCheckUpdateOrDelete;
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck;
      // default:
      //   return undefined;
    }
  }, [type]);

  const deleteRequest = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return financeReceiveAndPaymentBillDeleteV2;
      case BillTypeEnum['费用单']:
        return financeExpenseAndOtherIncomeBillDeleteTask;
      case BillTypeEnum['其他收入单']:
        return financeExpenseAndOtherIncomeBillDelete;
      // default:
      //   return undefined;
    }
  }, [type]);

  const columns = useMemo((): BizTableColumnType<FinanceBillDTO>[] => {
    return [
      ...tableColumns,
      {
        title: '操作',
        width: 140,
        key: 'action',
        fixed: 'right',
        render: (_, record) => {
          const {
            id = '',
            allowSettlementByOrder,
            businessDetailSource,
          } = record;
          const { showEdit, showDelete, showPass, showReject } =
            showOperationBtnMap(record);

          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <CheckBeforeEdit
                      receiptType={type}
                      id={id}
                      beforeCheckRequest={beforeCheckRequest}
                    />
                  ),
                  key: 'edit',
                  authId: authIdObj?.edit,
                  show: showEdit,
                },
                {
                  label: (
                    <DeleteReceipt
                      receiptType={type}
                      id={id}
                      tableRef={tableRef}
                      onSuccess={onDeleteSuccess}
                      beforeCheckRequest={beforeCheckRequest}
                      deleteRequest={deleteRequest}
                    />
                  ),
                  key: 'del',
                  authId: authIdObj?.deleteConfirm,
                  show: showDelete,
                },
                {
                  label: (
                    <Typography.Link onClick={() => toDetailPage(id)}>
                      通过
                    </Typography.Link>
                  ),
                  authId: authIdObj?.check,
                  key: 'pass',
                  show: showPass,
                },
                {
                  label: (
                    <Typography.Link onClick={() => toDetailPage(id)}>
                      拒绝
                    </Typography.Link>
                  ),
                  authId: authIdObj?.check,
                  key: 'reject',
                  show: showReject,
                },
                {
                  label: (
                    <Typography.Link
                      authId={authIdObj?.settle}
                      onClick={() => toSettlePage?.(id)}
                    >
                      按单结算
                    </Typography.Link>
                  ),
                  authId: authIdObj?.settle,
                  key: 'settle',
                  show:
                    !!allowSettlementByOrder &&
                    businessDetailSource ===
                      SettlementDetailTypeEnum.手工选择结算,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [
    tableColumns,
    type,
    beforeCheckRequest,
    authIdObj?.edit,
    authIdObj?.deleteConfirm,
    authIdObj?.check,
    authIdObj?.settle,
    tableRef,
    onDeleteSuccess,
    deleteRequest,
    toDetailPage,
    toSettlePage,
  ]);

  return {
    columns,
  };
};
