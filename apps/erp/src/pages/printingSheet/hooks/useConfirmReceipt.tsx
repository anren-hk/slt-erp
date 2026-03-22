import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConfirmReceiptProps } from '../types';
import {
  printingBillReceiveRecordCreate,
  type PrintingBillReceiveRecordCreateRequest,
  type PrintingBillDeliveryRecordVO,
  type BillPrintingBillDetailResponse,
  billPrintingBillDetail,
} from '@slt/services';
import {
  Form,
  msgSuccess,
  type EditableTableRef,
  type FormProps,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { debounce } from 'lodash-es';
import dayjs from 'dayjs';
import type { CommonRecord } from '@slt/base-utils';

export const useConfirmReceipt = (options: ConfirmReceiptProps) => {
  const { record, cb, isBtn } = options;

  const editTableRef = useRef<EditableTableRef>(null);
  const [tabsData, setTabsData] = useState<BillPrintingBillDetailResponse>();
  const [modalVisible, setModalVisible] = useState(false);
  // 发货记录
  const [dataSource, setDataSource] = useState<PrintingBillDeliveryRecordVO[]>(
    [],
  );
  const [form] = Form.useForm();

  const { mutate: mutateConfirmReceipt, isMutating } = useMutation(
    printingBillReceiveRecordCreate,
  );
  const { mutate: mutatePrintingBillDetail } = useMutation(
    billPrintingBillDetail,
  );

  const onRowDataChange = debounce(
    (_, list?: PrintingBillDeliveryRecordVO[]) => {
      list && setDataSource(list);
    },
    200,
  );

  /** 本次收货总数 */
  const totalReceiptNum = useMemo(() => {
    if (!modalVisible) {
      return 0;
    }
    return dataSource.reduce((prev, cur: CommonRecord) => {
      return prev + Number(cur?.currentReceivedQty ?? 0);
    }, 0);
  }, [dataSource, modalVisible]);

  /** 订单数量 */
  const orderNum = useMemo(() => {
    return record.qty;
  }, [record]);

  /** 已发货数量 */
  const deliveryNum = useMemo(() => {
    return (tabsData?.deliveryRecordList ?? []).reduce(
      (prev, cur) => prev + Number(cur?.qty ?? 0),
      0,
    );
  }, [tabsData?.deliveryRecordList]);

  /** 已收货数量 */
  const receiptNum = useMemo(() => {
    return (tabsData?.receiveRecordList ?? []).reduce(
      (prev, cur) => prev + Number(cur?.qty ?? 0),
      0,
    );
  }, [tabsData?.receiveRecordList]);

  /** 未收货数量 */
  const unReceiptNum = useMemo(() => {
    return deliveryNum - receiptNum;
  }, [deliveryNum, receiptNum]);

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const confirmReceipt: FormProps<PrintingBillReceiveRecordCreateRequest>['onFinish'] =
    async (values) => {
      const isPass = await editTableRef.current?.validateFields();
      if (!isPass) {
        return;
      }

      const { receiveTime, warehouseId, remark } = values;

      const res = await mutateConfirmReceipt({
        billId: record.id,
        receiveTime: dayjs(receiveTime).format('YYYY-MM-DD 00:00:00'),
        warehouseId,
        qty: totalReceiptNum,
        remark: remark?.trim(),
        receiveDetailList: dataSource.map(
          (
            item: PrintingBillDeliveryRecordVO & {
              currentReceivedQty?: number;
            },
          ) => {
            return {
              deliveryRecordId: item.id,
              qty: Number(item.currentReceivedQty) || 0,
            };
          },
        ),
      });
      if (res.success) {
        msgSuccess('操作成功');
        cb?.();
        setModalVisible(false);
        form.resetFields(['warehouseId', 'remark']);
      }
    };

  useEffect(() => {
    if (!modalVisible) {
      return;
    }

    mutatePrintingBillDetail({ id: record.id }).then((res) => {
      if (res.success && res.data) {
        const { data } = res;
        setTabsData(data);
        if (
          data?.deliveryRecordList &&
          data?.deliveryRecordList?.length !== 0
        ) {
          const deliveryRecordList = data.deliveryRecordList
            .filter(
              (item) => item.waitReceiveQty && Number(item.waitReceiveQty) > 0,
            )
            .map((item) => {
              return {
                ...item,
                currentReceivedQty: item.waitReceiveQty,
              };
            });

          setDataSource(deliveryRecordList);
        }
      }
    });
  }, [mutatePrintingBillDetail, modalVisible, record.id]);

  useEffect(() => {
    form.setFieldValue('qty', totalReceiptNum);
  }, [totalReceiptNum, form]);

  return {
    isBtn,
    editTableRef,
    modalVisible,
    setModalVisible,
    dataSource,
    form,
    confirmReceipt,
    isMutating,
    onRowDataChange,
    orderNum,
    deliveryNum,
    receiptNum,
    unReceiptNum,
    handleCancel,
  };
};
