import type { YTRequest } from '@slt/net';

export type BillAttachmentRequest = {
  fileUrl: string;
  fileName?: string;
  fileType?: number;
};

/** 单据详情附件上传 */
export const stockBillUpdateAttachment = (data: {
  id: string;
  billAttachmentList: BillAttachmentRequest[];
}): YTRequest<boolean> => {
  return {
    url: '/stock/receive/and/payment/bill/update/attachment',
    data,
  };
};
