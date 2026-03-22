import { useCallback } from 'react';
import { SelectOrderTagsModal } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal';
import { msgSuccess, Typography } from '@slt/base-ui';
import { useOrderContext } from '../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsOrderAddTag } from '@slt/services';
import type { SelectOrderTagsParams } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal.types';

/**批量修改标签 */
export const EditTag = () => {
  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: addTag } = useMutation(omsOrderAddTag);

  const showModal = useCallback(
    (callback: () => void) => {
      const selected = getCheckedRows();
      if (selected?.selectedRowKeys) {
        callback?.();
      }
    },
    [getCheckedRows],
  );

  const handleAdd = useCallback(
    async (tags: SelectOrderTagsParams, onCancel: () => void) => {
      const selected = getCheckedRows();
      const res = await addTag({
        orderIds: selected?.selectedRowKeys,
        tagNames: tags?.tagNames,
      });
      if (res.success) {
        msgSuccess('修改成功');
        onCancel();
        onReload();
      }
    },
    [addTag, getCheckedRows, onReload],
  );

  return (
    <SelectOrderTagsModal
      isOrderStrategy
      onAdd={handleAdd}
      trigger={(onClick) => {
        return (
          <Typography.Link onClick={() => showModal(onClick)}>
            修改标签
          </Typography.Link>
        );
      }}
    />
  );
};
