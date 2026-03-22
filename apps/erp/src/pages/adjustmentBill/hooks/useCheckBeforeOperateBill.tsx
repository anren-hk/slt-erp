import { ReceiptListPageUrl } from '@/components/biz/receipt/constants';
import type { CheckRecordDTO } from '@/components/biz/receipt/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useMutation } from '@slt/net-query';
import {
  financeAdjustAccountCheckUpdateOrDelete,
  type CheckResultDTO,
  type CheckResultParams,
} from '@slt/services';
import { ReceiptCheckType } from '@slt/utils';
import { useCallback, useState } from 'react';

type Props = {
  id: string;
};

export const useCheckBeforeOperateBill = (props: Props) => {
  const { id } = props;
  const { openTab } = useOpenTab();

  const [visible, setVisible] = useState(false);
  const [resultList, setResultList] = useState<CheckResultDTO[]>([]);

  const { mutate: checkEditable } = useMutation(
    financeAdjustAccountCheckUpdateOrDelete,
  );

  const { mutate: checkDeletable } = useMutation(
    financeAdjustAccountCheckUpdateOrDelete,
  );

  const handleReset = useCallback(() => {
    setVisible(false);
    setResultList([]);
  }, []);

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

  const handleCheckResult = useCallback((data: CheckResultParams) => {
    const { resultList, limitedResultList, continuesResultList } = data;

    let list: CheckResultDTO[] = [];
    if (resultList && resultList.length > 0) {
      list = resultList;
    } else if (limitedResultList && limitedResultList.length > 0) {
      list = limitedResultList;
    } else if (continuesResultList && continuesResultList.length > 0) {
      list = continuesResultList;
    }

    setResultList(list);
    setVisible(true);
  }, []);

  const handleCheckBeforeEdit = useCallback(async () => {
    const res = await checkEditable({
      id,
      checkType: ReceiptCheckType['编辑'],
    });

    if (res?.success && res?.data) {
      if (res.data.continues) {
        return true;
      } else {
        handleCheckResult(res.data);
      }
    }
    return false;
  }, [checkEditable, handleCheckResult, id]);

  const handleCheckBeforeDelete = useCallback(async () => {
    const res = await checkDeletable({
      id,
      checkType: ReceiptCheckType['删除'],
    });

    if (res?.success && res?.data) {
      if (res.data.continues) {
        return true;
      } else {
        handleCheckResult(res.data);
      }
    }
    return false;
  }, [checkDeletable, handleCheckResult, id]);

  return {
    visible,
    resultList,
    handleReset,
    handleLinkToListPage,
    handleCheckBeforeEdit,
    handleCheckBeforeDelete,
  };
};
