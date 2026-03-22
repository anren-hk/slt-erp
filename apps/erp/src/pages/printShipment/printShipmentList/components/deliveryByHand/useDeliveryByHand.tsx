import { OrderStatus } from '@/pages/order/orderManagement/constants';
import {
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  type EditableTableRef,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderDeliveryBatchManualHandlingAsync,
  type SaleOrderDeliveryPageDTO,
} from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import { usePrintShipmentContext } from '../../../context/PageContext';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';
import { useEditableTableValidatorRules } from '@slt/biz-ui';

export const useDeliveryByHand = () => {
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState<SaleOrderDeliveryPageDTO[]>([]);

  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm();

  const { getCheckedRows, onReload } = usePrintShipmentContext();

  const { mutate: batchHandlingDeliveryAsync, isMutating: isLoading } =
    useMutation(omsSaleOrderDeliveryBatchManualHandlingAsync);

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '至少保留一个订单手工发货',
    editableTableRef,
  });

  const updateDataSource = useCallback(
    (list: SaleOrderDeliveryPageDTO[]) => {
      setDataSource(list);
      form.setFieldsValue({
        deliveryByHandList: list,
      });
    },
    [form],
  );

  const handleReset = useCallback(() => {
    updateDataSource([]);
  }, [updateDataSource]);

  const showModal = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRows) {
      /**只能选择发货中的订单操作 */
      if (
        selected?.selectedRows?.every(
          (item) =>
            OrderStatus.Delivering === (item.orderStatus as OrderStatus),
        )
      ) {
        const newList = selected?.selectedRows?.map((item) => {
          return {
            ...item,
            logisticsInfo: {
              label: item.logisticsName,
              value: item.logisticsId,
            },
          };
        });
        setVisible(true);
        updateDataSource(newList);
      } else {
        msgWarn('请选择发货中的订单手工发货');
      }
    }
  }, [getCheckedRows, updateDataSource]);

  const handleCancel = useCallback(() => {
    handleReset();
    setVisible(false);
  }, [handleReset]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      if (values && dataSource?.length) {
        const params = {
          itemList: dataSource?.map((item) => {
            return {
              orderId: item.id,
              userLogisticsId: item.logisticsInfo?.value,
              logisticsNo: item.logisticsNo,
              deliveryMethod: item.deliveryMethod,
            };
          }),
        };
        const res = await batchHandlingDeliveryAsync(params);
        if (res.success) {
          msgSuccess(ASYNC_API_SUCCESS_TIPS);
          handleCancel();
          onReload();
        }
      }
    });
  }, [batchHandlingDeliveryAsync, dataSource, form, handleCancel, onReload]);

  const onRowDataChange = useCallback(
    (row?: SaleOrderDeliveryPageDTO, list?: SaleOrderDeliveryPageDTO[]) => {
      updateDataSource(list || []);
    },
    [updateDataSource],
  );

  /**删除 */
  const handleDelete = useCallback(
    (id: string) => {
      if (dataSource?.length > 1) {
        Modal.confirm({
          title: '确认删除当前订单吗？',
          onOk: () => {
            const newList = dataSource?.filter((item) => item.id !== id);
            updateDataSource(newList);
          },
        });
      } else {
        msgWarn('至少保留一个订单手工发货');
      }
    },
    [dataSource, updateDataSource],
  );

  return {
    form,
    isLoading,
    visible,
    dataSource,
    editableTableRef,
    rules,
    showModal,
    handleCancel,
    handleOk,
    onRowDataChange,
    handleDelete,
  };
};
