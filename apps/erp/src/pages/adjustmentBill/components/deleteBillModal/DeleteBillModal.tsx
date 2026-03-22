import { ResultModal } from '@/components/biz/receipt/components/resultModal/ResultModal';
import { Modal, Typography, msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  financeAdjustAccountDelete,
  type FinanceAdjustAccountQueryOrderListDTO,
} from '@slt/services';
import { useCallback } from 'react';
import { useCheckBeforeOperateBill } from '../../hooks/useCheckBeforeOperateBill';

type Props = {
  record: FinanceAdjustAccountQueryOrderListDTO;
  tableRef?: React.RefObject<
    BizTableRef<FinanceAdjustAccountQueryOrderListDTO>
  >;
};

/** 删除调账单 */
export const DeleteBillModal = (props: Props) => {
  const { record, tableRef } = props;
  const { id = '' } = record;

  const { mutate: deleteBill } = useMutation(financeAdjustAccountDelete);

  const {
    visible,
    resultList,
    handleReset,
    handleLinkToListPage,
    handleCheckBeforeDelete,
  } = useCheckBeforeOperateBill({ id });

  const handleClickDelete = useCallback(() => {
    Modal.confirm({
      title: '提示',
      content: '是否确认删除该数据',
      onOk: () => {
        return new Promise((resolve, reject) => {
          handleCheckBeforeDelete().then((result) => {
            if (result) {
              deleteBill({ id }).then((res) => {
                if (res.success) {
                  msgSuccess('删除成功');
                  tableRef?.current?.reload();
                  resolve(true);
                } else {
                  reject(false);
                }
              });
            } else {
              resolve(true);
            }
          });
        });
      },
    });
  }, [deleteBill, handleCheckBeforeDelete, id, tableRef]);

  return (
    <>
      <Typography.Link onClick={handleClickDelete}>删除</Typography.Link>
      <ResultModal
        title="单据删除失败，失败原因如下"
        visible={visible}
        resultList={resultList}
        handleClose={handleReset}
        handleLink={handleLinkToListPage}
      />
    </>
  );
};
