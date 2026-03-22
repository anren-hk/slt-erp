import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  printingBillQuery,
  type AttachmentBO,
  type PrintingBillAddressDetailVO,
  type PrintingBillVO,
} from '@slt/services';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { useCallback, useEffect, useState } from 'react';
import { getFileTypeByNumber } from '../utils/fileTypeAbout';
import { UploadStatus } from '@slt/upload-core';

export const useInitialValues = (id?: string) => {
  const { mutate: queryPrintSheetDetail } = useMutation(printingBillQuery);

  const [detailData, setDetailData] = useState<PrintingBillVO>();
  const [detailLoading, setDetailLoading] = useState(true);

  const getPrintSheetDetail = useCallback(
    async (id: string) => {
      const res = await queryPrintSheetDetail({ id });
      if (res.success && res.data) {
        const { data } = res;
        // 处理日期格式
        const newData: CommonRecord = cloneDeep(data);
        const { billDateTime, expectDeliveryTime, goodsDetail } = newData;
        billDateTime && (newData.billDateTime = dayjs(billDateTime));
        expectDeliveryTime &&
          (newData.expectDeliveryTime = dayjs(expectDeliveryTime));

        if (goodsDetail?.publicationTime) {
          newData.goodsDetail.publicationTime = dayjs(
            goodsDetail.publicationTime,
          );
        }

        // 处理附件格式
        newData.printingBillAttachmentList =
          newData.printingBillAttachmentList?.map(
            (item: AttachmentBO, index: number) => ({
              uid: index + '',
              name: item.fileName,
              url: item.fileUrl,
              status: UploadStatus.Done,
              type: getFileTypeByNumber(item.fileType) || '',
            }),
          );

        // 处理地址
        newData.sampleBookAddress = newData?.cascadeNodeList;
        // address
        newData.printingReceiveAddressDetailList =
          newData?.printingReceiveAddressDetailList?.map(
            (item: PrintingBillAddressDetailVO) => {
              const { cascadeNodeList } = item;
              return {
                ...item,
                address: cascadeNodeList,
              };
            },
          );

        // 处理出版商和印刷厂可能没有数据的情况
        if (newData?.customerName && newData?.customerId) {
          newData.customerId = {
            label: newData.customerName,
            value: newData.customerId,
          };
        }
        if (
          newData?.entrustPublishHouseName &&
          newData?.entrustPublishHouseId
        ) {
          newData.entrustPublishHouseId = {
            label: newData.entrustPublishHouseName,
            value: newData.entrustPublishHouseId,
          };
        }

        setDetailData(newData as PrintingBillVO);
      }

      setDetailLoading(false);
    },
    [queryPrintSheetDetail],
  );

  useEffect(() => {
    id && getPrintSheetDetail(id);
  }, [getPrintSheetDetail, id]);

  return {
    detailData,
    detailLoading,
  };
};
