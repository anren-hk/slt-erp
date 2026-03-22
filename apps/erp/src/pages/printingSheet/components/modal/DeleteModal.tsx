import { Modal, msgError, msgSuccess, Typography } from '@slt/base-ui';
import type { DeleteModalProps } from '../../types';
import { useMutation } from '@slt/net-query';
import {
  printingBillDelete,
  printingBillCheckUpdateOrDelete,
} from '@slt/services';
import { useState } from 'react';

/** 删除提示弹窗 */
export const DeleteModal = (props: DeleteModalProps) => {
  const { params, cb, type } = props;
  const [modalVisible, setModalVisible] = useState(false);

  const { mutate: mutateBillDelete, isMutating } =
    useMutation(printingBillDelete);
  const { mutate: mutateBillCheck } = useMutation(
    printingBillCheckUpdateOrDelete,
  );

  const handleDelete = async () => {
    const checkoutResult = await mutateBillCheck({ ...params, checkType: 2 });
    if (checkoutResult.success && checkoutResult.data) {
      const { continues, continuesResultList } = checkoutResult.data;
      if (!(continues && !continuesResultList?.length)) {
        msgError('印刷厂已经接单，不允许删除！');
        cb?.();
        setModalVisible(false);
        return;
      }
    }

    const res = await mutateBillDelete(params);
    if (res.success) {
      msgSuccess('操作成功');
      cb?.();
      setModalVisible(false);
    }
  };

  return (
    <Modal
      title="删除单据"
      type="edit"
      open={modalVisible}
      confirmLoading={isMutating}
      onOk={handleDelete}
      onCancel={() => setModalVisible(false)}
      trigger={
        <Typography.Link
          onClick={() => setModalVisible(true)}
          authId={type === 1 ? '2221' : '2243'}
        >
          删除
        </Typography.Link>
      }
    >
      <Typography.Text>是否确认删除该数据？</Typography.Text>
    </Modal>
  );
};
