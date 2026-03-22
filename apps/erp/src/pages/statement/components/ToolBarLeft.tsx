import { Button, Space } from '@slt/base-ui';
import { StatementTypeEnum, type ToolBarLeftProps } from '../types';
import { TimeSetModal } from './modal/TimeSetModal';
import { useBillOperation } from '../hooks/useBillOperation';
import { authIdsMap } from '@/constants/authIds';
import { GoTransactionModal, SaveFailedReasonModal } from '@/components/biz';

export const ToolBarLeft = (props: ToolBarLeftProps) => {
  const { type, tableRef } = props;

  const {
    saveFailedReasonModalRef,
    dataInfo,
    handleOpenGoTransactionModal,
    handleGoTransactionConfirm,
    getSelectedRows,
    tableReload,
    handleToReconciliationByType,
    handleVerifyStatement,
    handleMarkFinishStatement,
    handleDeleteStatement,
  } = useBillOperation({ type, tableRef });

  return (
    <Space>
      <Button
        type="primary"
        onClick={handleToReconciliationByType}
        authId={
          type === StatementTypeEnum.客户
            ? authIdsMap.clientStatement.create
            : authIdsMap.supplierStatement.create
        }
      >
        创建对账单
      </Button>
      <Button
        onClick={() => handleVerifyStatement()}
        authId={
          type === StatementTypeEnum.客户
            ? authIdsMap.clientStatement.confirm
            : authIdsMap.supplierStatement.confirm
        }
      >
        核实对账单
      </Button>
      <GoTransactionModal
        isStatement
        type={type}
        dataInfo={dataInfo}
        handleOpen={handleOpenGoTransactionModal}
        handleConfirm={handleGoTransactionConfirm}
        buttonProps={{
          authId:
            type === StatementTypeEnum.客户
              ? authIdsMap.receivedBill.add
              : authIdsMap.payBillList.add,
        }}
      />
      <Button
        onClick={() => handleMarkFinishStatement()}
        authId={
          type === StatementTypeEnum.客户
            ? authIdsMap.clientStatement.mark
            : authIdsMap.supplierStatement.mark
        }
      >
        标记对账完成
      </Button>
      {type === StatementTypeEnum.客户 ? (
        <TimeSetModal
          getSelectedRows={getSelectedRows}
          cb={tableReload}
          type={type}
        />
      ) : null}
      <Button
        onClick={() => handleDeleteStatement()}
        authId={
          type === StatementTypeEnum.客户
            ? authIdsMap.clientStatement.delete
            : authIdsMap.supplierStatement.delete
        }
      >
        删除账单
      </Button>
      <SaveFailedReasonModal
        ref={saveFailedReasonModalRef}
        defaultShowTips={false}
      />
    </Space>
  );
};
