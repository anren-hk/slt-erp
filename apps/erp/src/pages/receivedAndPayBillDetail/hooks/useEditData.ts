import type { BillSynergyInfoDTO } from '@/hooks/bizHooks/useBillOperate';
import { getBillTypeOptions, getBusinessDataByBillData } from '@/utils/bill';
import { getFileTypeByNumber } from '@/utils/fileTypeAbout';
import type { FormInstance } from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import { financeReceiveAndPaymentBillQueryOrder } from '@slt/services';
import { UploadStatus } from '@slt/upload-core';
import type { BillBusinessType, CommonSelectEnum } from '@slt/utils';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import { useCallback, useEffect, useState, type Dispatch } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  billTypeNameKeys,
  paymentBillFilterBusinessTypes,
  receiveBillFilterBusinessTypes,
} from '../formConfig';

export const useEditData = (props: {
  id?: string | null;
  form: FormInstance;
  isPay?: boolean;
  setBusinessTypes: Dispatch<
    React.SetStateAction<CommonSelectEnum<BillBusinessType>[]>
  >;
}) => {
  const { id, form, isPay, setBusinessTypes } = props;

  const [loading, setLoading] = useState<boolean>(false);
  const [initialData, setInitialData] = useState<CommonRecord>();
  const [synergyInfo, setSynergyInfo] = useState<BillSynergyInfoDTO>();

  const fetchData = useCallback(async () => {
    if (id) {
      setLoading(true);
      const res = await net
        .fetch(financeReceiveAndPaymentBillQueryOrder({ id }))
        .finally(() => {
          setLoading(false);
        });
      if (res.data) {
        const {
          billDateTime,
          customerId,
          customerName,
          salesManId,
          salesManName,
          detailList,
          allocatedAmount,
          discount,
          prePayment,
          businessBillList,
          departmentCascadeIdList,
          departmentId,
          synergyStatus,
          rejectReason,
          billAttachmentList,
          businessDetailStatementId,
          businessDetailStatementNo,
          businessDetailBillTimeStart,
          businessDetailBillTimeEnd,
          businessDetailBillTypes = [],
          ...rest
        } = res.data;
        const newValue: CommonRecord = {
          businessDetailBillTypes,
          businessDetailBillTime:
            businessDetailBillTimeStart && businessDetailBillTimeEnd
              ? [
                  dayjs(businessDetailBillTimeStart),
                  dayjs(businessDetailBillTimeEnd),
                ]
              : undefined,
          businessDetailStatementId:
            businessDetailStatementId && businessDetailStatementNo
              ? {
                  label: businessDetailStatementNo,
                  value: businessDetailStatementId,
                }
              : undefined,
          billDateTime: dayjs(billDateTime),
          customer:
            customerName && customerId
              ? { label: customerName, value: customerId }
              : undefined,
          salesMan:
            salesManName && salesManId
              ? { label: salesManName, value: salesManId }
              : undefined,
          detailList: detailList?.map((item: CommonRecord) => ({
            ...item,
            tempId: uuidv4(),
            amount: toNumber(item.amount),
            settlementType:
              item.settlementTypeText && item.settlementType
                ? { label: item.settlementTypeText, value: item.settlementType }
                : undefined,
          })),
          allocatedAmount: toNumber(allocatedAmount),
          discount: toNumber(discount),
          prePayment: toNumber(prePayment),
          departmentId: departmentCascadeIdList,
          businessBillList: businessBillList?.map((item: CommonRecord) => {
            const { receiveAmount, arrearsAmount, settlementAmount } = item;
            const currentReceivedAmount = toNumber(
              (Number(receiveAmount) || 0) - (Number(arrearsAmount) || 0),
            );
            return {
              ...item,
              receiveAmount: toNumber(receiveAmount)?.toFixed(2),
              arrearsAmount: toNumber(arrearsAmount),
              settlementAmount: toNumber(settlementAmount),
              currentReceivedAmount,
            };
          }),
          ...rest,
        };
        // 处理附件格式
        if (billAttachmentList && Array.isArray(billAttachmentList)) {
          newValue.billAttachmentList = billAttachmentList.map(
            (item, index) => ({
              uid: index + '',
              name: item.fileName,
              url: item.fileUrl,
              status: UploadStatus.Done,
              type: getFileTypeByNumber(item.fileType) || '',
            }),
          );
        }

        const nameKeys = billTypeNameKeys.filter((key) =>
          isPay ? [] : !['采购入库单', '采购退货单'].includes(key),
        );
        const billTypeOptions = getBillTypeOptions(nameKeys);
        const businessTypes = getBusinessDataByBillData(
          businessDetailBillTypes,
          billTypeOptions,
          'businessTypes',
        );
        const hideBusinessTypes = isPay
          ? paymentBillFilterBusinessTypes
          : receiveBillFilterBusinessTypes;
        const businessTypeOptions = businessTypes.filter(
          (r) => !hideBusinessTypes.includes(r.value),
        );

        setBusinessTypes(businessTypeOptions);
        setInitialData(newValue);
        setSynergyInfo({ synergyStatus, rejectReason });
      }
    }
  }, [id, setLoading, isPay, setBusinessTypes]);

  useMount(() => {
    fetchData();
  });

  useEffect(() => {
    initialData && form.resetFields();
  }, [form, initialData]);

  return {
    initialData,
    loading,
    synergyInfo,
    onEchoBill: fetchData,
  };
};
