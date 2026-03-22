import { useCallback, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { CheckBeforeEditProps } from './types';
import type { CheckResultDTO } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { ReceiptEditPageUrl, ReceiptListPageUrl } from '../constants';
import type { CheckRecordDTO } from '../types';
import { useActions } from '@/store/system';

export const useCheckBeforeEdit = (props: CheckBeforeEditProps) => {
  const {
    receiptType,
    beforeCheckRequestParams,
    id,
    closePreTab,
    beforeCheckRequest,
  } = props;
  const [visible, setVisible] = useState(false);
  const [resultList, setResultList] = useState<CheckResultDTO[] | null>(null);

  const { mutate: checkDeleteReceipt } = useMutation(beforeCheckRequest);

  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab } = useActions();

  /**跳转编辑单据页面 */
  const handleLinkToEditPage = useCallback(
    async (id: string) => {
      const route = ReceiptEditPageUrl[receiptType];
      if (id && route) {
        closePreTab && closeAndRefreshPrevTab();
        openTab(route, {
          search: { id },
        });
      }
    },
    [closeAndRefreshPrevTab, closePreTab, openTab, receiptType],
  );

  const handleCheckBeforeEdit = useCallback(
    async (e: React.MouseEvent<HTMLSpanElement>) => {
      e.stopPropagation();
      if (id) {
        let params = {};
        if (beforeCheckRequestParams) {
          params = beforeCheckRequestParams;
        } else {
          params = { id, checkType: 1 };
        }

        const res = await checkDeleteReceipt(params);
        if (res.success && res.data) {
          const {
            continues,
            resultList,
            limitedResultList,
            continuesResultList,
          } = res.data;
          let checkList: CheckResultDTO[] = [];
          if (resultList && resultList.length > 0) {
            checkList = resultList;
          } else if (limitedResultList && limitedResultList.length > 0) {
            checkList = limitedResultList;
          } else if (continuesResultList && continuesResultList.length > 0) {
            checkList = continuesResultList;
          }

          if (continues) {
            //能够删除
            handleLinkToEditPage(id);
          } else {
            //展示不能删除原因
            setResultList(checkList);
            setVisible(true);
          }
        }
      }
    },
    [checkDeleteReceipt, handleLinkToEditPage, id],
  );

  const handleClose = useCallback(() => {
    setResultList(null);
    setVisible(false);
  }, []);

  /** 跳转单据列表并带上单据编号 */
  const handleLinkToListPage = useCallback(
    (record: CheckRecordDTO) => {
      const { billNo, resourceType } = record || {};
      const route = ReceiptListPageUrl[resourceType];
      if (billNo && route) {
        openTab(route, {
          search: { billNo },
          refresh: true,
        });
      }
    },
    [openTab],
  );

  return {
    ...props,
    visible,
    resultList,
    handleCheckBeforeEdit,
    handleClose,
    handleLinkToListPage,
  };
};
