import { Typography } from '@slt/base-ui';
import type { DeleteReceiptProps } from './types';
import { useDeleteReceipt } from './useDeleteReceipt';
import { ResultModal } from '../components/resultModal/ResultModal';
import type { CommonRecord } from '@slt/base-utils';

/** 单据删除前校验。校验通过才调对应删除单据接口*/
export const DeleteReceipt = <T extends CommonRecord>(
  props: DeleteReceiptProps<T>,
) => {
  const {
    authId,
    visible,
    resultList,
    handleClose,
    handleDeleteCheck,
    handleLinkToListPage,
  } = useDeleteReceipt(props);

  return (
    <>
      <Typography.Link authId={authId} onClick={handleDeleteCheck}>
        删除
      </Typography.Link>
      <ResultModal
        title="单据删除失败，失败原因如下"
        visible={visible}
        resultList={resultList}
        handleClose={handleClose}
        handleLink={handleLinkToListPage}
      />
    </>
  );
};
