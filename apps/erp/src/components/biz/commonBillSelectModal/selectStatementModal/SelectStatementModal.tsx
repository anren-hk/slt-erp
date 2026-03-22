import {
  basicReconciliationQuery,
  financeContrastSupplierReconciliationQuery,
} from '@slt/services';
import { CommonBillSelectModal } from '../CommonBillSelectModal';
import { useColumns } from './useColumns';
import type { SelectStatementModalProps } from './type';

/** 对账单选择弹窗 */
export const SelectStatementModal = (props: SelectStatementModalProps) => {
  const {
    type,
    searchColumns,
    columns,
    extraParams,
    billTypes,
    afterOk,
    modalProps,
  } = useColumns(props);
  return (
    <CommonBillSelectModal
      modalTitle="添加对账单据"
      triggerText="添加单据"
      modalOkText="添加"
      request={
        type === 1
          ? basicReconciliationQuery
          : financeContrastSupplierReconciliationQuery
      }
      searchColumns={searchColumns}
      columns={columns}
      afterOk={afterOk}
      extraParams={{ statementStatus: 0, settlementStatus: 0, ...extraParams }}
      requestConfig={{
        beforeData: {
          beforeSearchData: (data) => {
            const { sourceTypes } = data;
            if (!data.billTypes || data.billTypes.length === 0) {
              data.billTypes = billTypes.map((item) => item.value);
            }
            if (sourceTypes) {
              data.sourceTypes = Array.isArray(sourceTypes)
                ? sourceTypes
                : [sourceTypes];
            }
            return data;
          },
        },
      }}
      modalProps={modalProps}
    />
  );
};
