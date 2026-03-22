import { useCallback, useRef, forwardRef, useImperativeHandle } from 'react';
import { Button, msgWarn, TypographyV2 } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { hasOverlap } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  omsOrderDetailConvertToExceptionOrder,
  type SaleOrderPageDTO,
} from '@slt/services';
import {
  SelectExceptionModal,
  type ExceptionModalRef,
} from '@/components/biz/selectExceptionModal/SelectExceptionModal';
import type { SelectExceptionParams } from '@/components/biz/selectExceptionModal/SelectExceptionModal.type';
import { useOrderContext } from '../../../context/PageContext';
import { OrderStatus } from '../../../constants';

type Props = {
  onClose?: () => void;
  type?: 'link' | 'button';
  selectRows?: SaleOrderPageDTO[];
  hideTrigger?: boolean;
};

/**转异常 */
export const TurnException = forwardRef((props: Props, ref) => {
  const { onClose, type = 'button', selectRows, hideTrigger } = props;
  const { mutate: exceptionOrder, isMutating: isLoading } = useMutation(
    omsOrderDetailConvertToExceptionOrder,
  );

  const { onReload, getCheckedRows } = useOrderContext();
  const modalRef = useRef<ExceptionModalRef>(null);
  const overrideRowsRef = useRef<SaleOrderPageDTO[] | undefined>(undefined);

  useImperativeHandle(ref, () => ({
    show: (rows?: SaleOrderPageDTO[]) => {
      overrideRowsRef.current = rows;
      const res = handleCheck();
      if (res) {
        modalRef.current?.show();
      }
    },
  }));
  const handleCheck = useCallback(() => {
    const rows = overrideRowsRef.current?.length
      ? overrideRowsRef.current
      : selectRows;
    const selected = rows?.length ? rows : getCheckedRows()?.selectedRows;
    if (selected?.length) {
      //是否满足状态条件
      const selectedRowStatus = rows?.length
        ? rows?.map((item) => item.orderStatus)
        : getCheckedRows()?.selectedRows?.map((item) => item.orderStatus);
      const result = hasOverlap(
        [
          OrderStatus.WaitPay,
          OrderStatus.WaitAudit,
          OrderStatus.Exception,
          OrderStatus.Delivering,
          OrderStatus.ProcessingPayment,
        ],
        selectedRowStatus || [],
      );
      if (!result) {
        msgWarn(
          '您选中的订单不是【待付款】、【待审核】、【支付中】、【异常】、【发货中】状态，请重新选择',
        );
      }

      return result;
    }
  }, [getCheckedRows, selectRows]);

  /***转异常 */
  const handleException = useCallback(
    async (obj: SelectExceptionParams, onCancel: () => void) => {
      const { exceptionMessage, exceptionList } = obj;
      const rows = overrideRowsRef.current?.length
        ? overrideRowsRef.current
        : selectRows;
      const ids = rows?.length
        ? rows?.map((item) => item.id)
        : getCheckedRows()?.selectedRowKeys;
      const params = {
        saleOrderIdList: ids,
        exceptionId: exceptionList?.[0]?.value,
        exceptionMessage,
      };
      const response = await exceptionOrder(params);
      if (response.success) {
        batchOperationConfirm({
          response: response,
          tableId: '1748929824',
          copyKey: 'key',
          reload: onReload,
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: '40%',
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: '50%',
            },
          ],
        });
        overrideRowsRef.current = undefined;
        onClose?.();
        onCancel();
      }
    },
    [getCheckedRows, exceptionOrder, onReload, onClose, selectRows],
  );

  return (
    <SelectExceptionModal
      queryTagParams={{ getAll: false }}
      ref={modalRef}
      onOk={(params, cancel) => handleException(params, cancel)}
      onCancel={() => onClose?.()}
      showExceptionDes
      trigger={(onClick) => (
        <Button
          onClick={() => {
            const result = handleCheck();
            result && onClick();
          }}
          authId="761"
        >
          转异常
        </Button>
      )}
      confirmLoading={isLoading}
    />
  );
});
