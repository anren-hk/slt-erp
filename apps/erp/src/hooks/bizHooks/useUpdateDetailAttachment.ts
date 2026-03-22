import { getFileTypeNumber } from '@/utils/fileTypeAbout';
import { msgSuccess } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  stockBillUpdateAttachment,
  type BillAttachmentRequest,
} from '@slt/services';
import { UploadStatus, type UploadFile } from '@slt/upload-core';

export const useUpdateDetailAttachment = (options: { id?: string }) => {
  const { id } = options;

  const { mutate: mutateStockBillUpdateAttachment } = useMutation(
    stockBillUpdateAttachment,
  );

  const handleUpdateAttachment = async (fileList: UploadFile[]) => {
    if (!id) {
      return;
    }
    if (!fileList || fileList.length === 0) {
      return;
    }

    const hasAllSuccessList = fileList.every(
      (item) => item.status === UploadStatus.Done,
    );
    if (!hasAllSuccessList) {
      return;
    }

    const attachmentList = fileList
      .filter((item) => item.url)
      .map((item) => {
        const fileType = getFileTypeNumber(item);
        const { name, url } = item;
        return { fileName: name, fileUrl: url, fileType };
      }) as BillAttachmentRequest[];
    const res = await mutateStockBillUpdateAttachment({
      id,
      billAttachmentList: attachmentList,
    });
    if (res.success) {
      msgSuccess('操作成功');
    }
  };

  return { handleUpdateAttachment };
};
