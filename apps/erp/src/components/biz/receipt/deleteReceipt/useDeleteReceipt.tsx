import { useCallback, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { DeleteReceiptProps } from './types';
import { Modal, msgInfo, msgSuccess } from '@slt/base-ui';
import type { CheckResultDTO } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { ReceiptListPageUrl } from '../constants';
import type { CheckRecordDTO } from '../types';
import { ReceiptCheckType } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

export const useDeleteReceipt = <T extends CommonRecord>(
  props: DeleteReceiptProps<T>,
) => {
  const {
    id,
    tableRef,
    beforeCheckRequestParams,
    beforeCheckRequest,
    deleteRequest,
    onSuccess,
  } = props;
  const [visible, setVisible] = useState(false);
  const [resultList, setResultList] = useState<CheckResultDTO[] | null>(null);

  const { mutate: checkDeleteReceipt } = useMutation(beforeCheckRequest);
  const { mutate: deleteReceipt } = useMutation(deleteRequest);

  const { openTab } = useOpenTab();

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const handleDelete = useCallback(
    async (id: string) => {
      const res = await deleteReceipt({ id });
      if (res.success && res.data) {
        if (typeof res.data === 'object' && res.data.taskId) {
          msgInfo('结算单据较多，正在异步删除，请稍后关注系统右下角提示');
        } else {
          msgSuccess('删除成功');
        }

        onSuccess?.(res.data);
        onReload();
      }
    },
    [deleteReceipt, onReload, onSuccess],
  );

  const handleDeleteCheck = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>) => {
      e.stopPropagation();
      if (id) {
        Modal.confirm({
          title: '提示',
          content: '是否确认删除该数据',
          onOk: async () => {
            let params = {};
            if (beforeCheckRequestParams) {
              params = beforeCheckRequestParams;
            } else {
              params = { id, checkType: ReceiptCheckType['删除'] };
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
              } else if (
                continuesResultList &&
                continuesResultList.length > 0
              ) {
                checkList = continuesResultList;
              }

              if (continues) {
                //能够删除
                handleDelete(id);
              } else {
                //展示不能删除原因
                setResultList(checkList);
                setVisible(true);
              }
            }
          },
        });
      }
    },
    [beforeCheckRequestParams, checkDeleteReceipt, handleDelete, id],
  );

  const handleClose = useCallback(() => {
    setResultList(null);
    setVisible(false);
  }, []);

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

  return {
    ...props,
    visible,
    resultList,
    handleDeleteCheck,
    handleClose,
    handleLinkToListPage,
  };
};
