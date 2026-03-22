import { useCallback } from 'react';
import { SelectOrderTagsModal } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal';
import { msgSuccess, Typography } from '@slt/base-ui';
import { useOrderContext } from '../../../context/PageContext';
import { useMutation } from '@slt/net-query';
import { omsOrderRemoveTag, omsOrderAddAsyncTag } from '@slt/services';
import type { SelectOrderTagsParams } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal.types';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';

/**批量修改标签 */
export const EditTag = () => {
  const { getCheckedRows, onReload } = useOrderContext();

  const { mutate: asyncAddTag, isMutating: isAddLoading } =
    useMutation(omsOrderAddAsyncTag);
  const { mutate: removeTag, isMutating: isRemoveLoading } =
    useMutation(omsOrderRemoveTag);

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
      if (selected?.selectedRowKeys?.length) {
        const res = await asyncAddTag({
          orderIds: selected?.selectedRowKeys,
          tagNames: tags?.tagNames,
        });
        if (res.success) {
          msgSuccess(ASYNC_API_SUCCESS_TIPS);
          onCancel();
          onReload();
        }
      }
    },
    [asyncAddTag, getCheckedRows, onReload],
  );

  const handleRemove = useCallback(
    async (tags: SelectOrderTagsParams, onCancel: () => void) => {
      const selected = getCheckedRows();
      if (selected?.selectedRowKeys?.length) {
        const res = await removeTag({
          orderIds: selected?.selectedRowKeys,
          tagNames: tags?.tagNames,
        });
        if (res.success) {
          msgSuccess('移除成功');
          onCancel();
          onReload();
        }
      }
    },
    [removeTag, getCheckedRows, onReload],
  );

  return (
    <SelectOrderTagsModal
      title="修改标签"
      isOrderStrategy={false}
      queryTagParams={{
        getAll: false,
      }}
      confirmLoading={isAddLoading || isRemoveLoading}
      onAdd={handleAdd}
      onRemove={handleRemove}
      trigger={(onClick) => {
        return (
          <Typography.Link onClick={() => showModal(onClick)} authId="765">
            修改标签
          </Typography.Link>
        );
      }}
    />
  );
};
