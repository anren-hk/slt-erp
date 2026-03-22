import { ResultModal } from '@/components/biz/receipt/components/resultModal/ResultModal';
import { ReceiptListPageUrl } from '@/components/biz/receipt/constants';
import type { CheckRecordDTO } from '@/components/biz/receipt/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryRecalculationTaskCheckManualRecalculationExecuting,
  type CheckResultDTO,
} from '@slt/services';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';

type Props = {
  errorTitle: string;
};

export type CheckBeforeOperateModalRef = {
  handleCheck: () => Promise<boolean>;
};

export const CheckBeforeOperateModal = forwardRef<
  CheckBeforeOperateModalRef,
  Props
>((props, ref) => {
  const { errorTitle } = props;
  const { openTab } = useOpenTab();
  const { mutate: checkManualRecalculationExecuting } = useMutation(
    stockInventoryRecalculationTaskCheckManualRecalculationExecuting,
  );

  const [visible, setVisible] = useState(false);
  const [resultList, setResultList] = useState<CheckResultDTO[]>([]);

  /** 跳转单据列表并带上单据编号 */
  const handleLinkToListPage = useCallback(
    (record: CheckRecordDTO) => {
      const { billNo, resourceType } = record || {};
      const route =
        ReceiptListPageUrl[resourceType as keyof typeof ReceiptListPageUrl];
      if (billNo && route) {
        openTab(route, {
          search: { billNo },
          refresh: true,
        });
      }
    },
    [openTab],
  );

  const handleClose = useCallback(() => {
    setVisible(false);
    setResultList([]);
  }, []);

  const handleCheck = useCallback(async () => {
    const res = await checkManualRecalculationExecuting();
    if (res.success && res.data) {
      const { continues, resultList, limitedResultList, continuesResultList } =
        res.data;
      let checkList: CheckResultDTO[] = [];
      if (resultList && resultList.length > 0) {
        checkList = resultList;
      } else if (limitedResultList && limitedResultList.length > 0) {
        checkList = limitedResultList;
      } else if (continuesResultList && continuesResultList.length > 0) {
        checkList = continuesResultList;
      }

      if (continues) {
        return true;
      } else {
        setVisible(true);
        setResultList(checkList);
      }
    }
    return false;
  }, [checkManualRecalculationExecuting]);

  useImperativeHandle(ref, () => ({
    handleCheck,
  }));

  return (
    <ResultModal
      title={errorTitle}
      visible={visible}
      resultList={resultList}
      handleClose={handleClose}
      handleLink={handleLinkToListPage}
    />
  );
});
