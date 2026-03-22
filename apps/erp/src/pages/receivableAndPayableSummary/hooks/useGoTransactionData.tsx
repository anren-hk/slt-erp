import {
  type GoTransactionDataInfo,
  type GoTransactionFieldType,
} from '@/components/biz';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import { useAsyncPolling } from '@/hooks/useCreatePolling';
import { msgInfo } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  contrastQueryReceivableInfo,
  transactionBillCreateOrderByContrast,
  type ResponseDetailData,
} from '@slt/services';
import {
  BillBusinessType,
  defaultEmptySelectMessage,
  TaskManagementType,
  zeroNumber,
} from '@slt/utils';
import {
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';

type UseGoTransactionDataOptions = {
  type: 'client' | 'provider';
  tableRef: RefObject<BizTableRef<ResponseDetailData>>;
};

export const useGoTransactionData = (options: UseGoTransactionDataOptions) => {
  const { type, tableRef } = options;
  const { handleCreatePolling } = useAsyncPolling();

  const isClient = useMemo(() => type === 'client', [type]);
  const typeText = useMemo(() => (isClient ? '收' : '付'), [isClient]);

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  /** 去收款弹窗需要的展示信息 */
  const [dataInfo, setDataInfo] = useState<GoTransactionDataInfo>({
    count: 0,
    amount: 0,
    occupyReceiveBillNoList: [],
    needlessReceiveBillNoList: [],
    filteredCount: 0,
  });

  const { mutate: mutateContrastQueryReceivable } = useMutation(
    contrastQueryReceivableInfo,
  );
  const { mutate: mutateContrastReceivable } = useMutation(
    transactionBillCreateOrderByContrast,
  );

  /** 打开去收/付款弹窗，批量 */
  const handleOpenGoTransactionModal = async (
    setModalVisible: Dispatch<SetStateAction<boolean>>,
  ) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    const ids = selectedRows.map((item) => item.id);

    const res = await mutateContrastQueryReceivable({ contrastIdList: ids });

    if (!res.success) {
      return;
    }

    const {
      statementCount,
      waitReceiveAmount,
      currentReceiveAmount,
      occupyReceiveBillNoList = [],
      needlessReceiveBillNoList = [],
      needlessReceiveCount = zeroNumber,
    } = res.data || {};
    if (statementCount === 0) {
      const msg = `无可${typeText}款的单据，当前单据已${typeText}款完成或已被其他待审核${typeText}款单结算`;
      msgInfo(msg);
      return;
    }

    setDataInfo({
      count: statementCount,
      waitAmount: waitReceiveAmount,
      amount: currentReceiveAmount,
      occupyReceiveBillNoList,
      needlessReceiveBillNoList,
      filteredCount: needlessReceiveCount,
    });
    setModalVisible(true);
  };

  /** 去收/付款弹窗确认 */
  const handleGoTransactionConfirm = (formValues: GoTransactionFieldType) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      return;
    }

    const ids = selectedRows?.map((item) => item.id) || [];
    const customerId = selectedRows[0]?.customerId;
    const businessType = isClient
      ? BillBusinessType.收款单收款
      : BillBusinessType.付款单付款;

    void mutateContrastReceivable({
      contrastIdList: ids,
      businessType,
      customerId,
      ...formValues,
    }).then((res) => {
      if (!res.success || !res.data) {
        return;
      }

      const { taskId, success, failReason } = res.data;
      if (failReason) {
        if (saveFailedReasonModalRef?.current) {
          saveFailedReasonModalRef?.current?.showModal(failReason);
        }
        return;
      }

      if (success && taskId) {
        msgInfo(`正在生成${typeText}款单，请稍后关注系统右下角提示弹窗`);
        void handleCreatePolling({
          taskId,
          isOpenStart: true,
          taskCode: isClient
            ? TaskManagementType.在客户对账发起收款
            : TaskManagementType.在供应商对账发起付款,
        });
      }
    });
  };

  return {
    saveFailedReasonModalRef,
    /** 去收款弹窗需要的展示信息 */
    dataInfo,
    /** 打开去收/付款弹窗 */
    handleOpenGoTransactionModal,
    /** 去收/付款弹窗确认 */
    handleGoTransactionConfirm,
  };
};
